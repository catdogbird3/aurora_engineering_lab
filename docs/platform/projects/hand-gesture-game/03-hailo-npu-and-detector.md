# 模組 3：Hailo-10H NPU 與四層自動降級手勢引擎

本頁整理兩份核心推論模組：**`hailo_backend.py`**（負責 Hailo-10H `VDevice` 管理、2016 Anchor 解碼、手掌方向 Affine 旋轉裁切與 21 關鍵點反投影）與 **`hand_detector.py`**（實作 `Tier 4 -> Tier 1 -> Tier 2 -> Tier 3` 自動降級與雙手幾何分類）。

> 🔒 **去敏處理說明**：攝影機預設連線參數已改為讀取環境變數 `RECAMERA_HOST`，不含任何內部網段位址。

---

## 1. Hailo-10H NPU 雙模型串聯引擎（`hailo_backend.py`）

```python
"""
hailo_backend.py — Hailo-10H NPU 雙手偵測與 21 關鍵點推論引擎
==============================================================
使用兩個已編譯的 Hailo-10H HEF 模型:
  1. models/hand_detector_h10.hef   (192x192 Palm SSD 偵測)
  2. models/hand_landmarks_h10.hef  (224x224 21 關鍵點迴歸)
"""

import os
import math
from dataclasses import dataclass
from typing import List, Tuple

import cv2
import numpy as np

try:
    from hailo_platform import VDevice, FormatType
    HAILO_AVAILABLE = True
except ImportError:
    HAILO_AVAILABLE = False


@dataclass
class LandmarkPoint:
    x: float
    y: float
    z: float = 0.0


def _build_palm_anchors() -> np.ndarray:
    """建立 MediaPipe Palm Detector 2016 個 Anchor (24x24x2 + 12x12x6)"""
    anchors = []
    for grid, n_anch in ((24, 2), (12, 6)):
        for y in range(grid):
            cy = (y + 0.5) / grid
            for x in range(grid):
                cx = (x + 0.5) / grid
                for _ in range(n_anch):
                    anchors.append((cx, cy))
    return np.array(anchors, dtype=np.float32)


def _nms_palms(boxes: np.ndarray, scores: np.ndarray, iou_thresh: float = 0.30, max_keep: int = 2) -> List[int]:
    """對掌心偵測框 (cx, cy, w, h) 執行 Non-Maximum Suppression"""
    if len(scores) == 0:
        return []
    order = np.argsort(-scores)
    keep = []
    x1 = boxes[:, 0] - boxes[:, 2] * 0.5
    y1 = boxes[:, 1] - boxes[:, 3] * 0.5
    x2 = boxes[:, 0] + boxes[:, 2] * 0.5
    y2 = boxes[:, 1] + boxes[:, 3] * 0.5
    areas = np.maximum(0.0, x2 - x1) * np.maximum(0.0, y2 - y1)

    while len(order) > 0 and len(keep) < max_keep:
        i = int(order[0])
        keep.append(i)
        if len(order) == 1:
            break
        rest = order[1:]
        xx1 = np.maximum(x1[i], x1[rest])
        yy1 = np.maximum(y1[i], y1[rest])
        xx2 = np.minimum(x2[i], x2[rest])
        yy2 = np.minimum(y2[i], y2[rest])
        inter = np.maximum(0.0, xx2 - xx1) * np.maximum(0.0, yy2 - yy1)
        union = areas[i] + areas[rest] - inter + 1e-6
        iou = inter / union
        order = rest[iou <= iou_thresh]
    return keep


class HailoHandEngine:
    """管理 Hailo-10H VDevice 與兩個串聯推論模型 (Palm Detector + Hand Landmarks)"""

    def __init__(self, det_hef_path: str, lm_hef_path: str, score_thresh: float = 0.45):
        if not HAILO_AVAILABLE:
            raise RuntimeError("hailo_platform 未安裝")
        if not (os.path.exists(det_hef_path) and os.path.exists(lm_hef_path)):
            raise FileNotFoundError(f"找不到 HEF 模型: {det_hef_path} 或 {lm_hef_path}")

        self.score_thresh = score_thresh
        self.anchors = _build_palm_anchors()
        self._vdevice_ctx = None
        self._vdevice = None
        self._cim_det_ctx = None
        self._cim_lm_ctx = None

        try:
            self._vdevice_ctx = VDevice()
            self._vdevice = self._vdevice_ctx.__enter__()
            self._im_det = self._vdevice.create_infer_model(det_hef_path)
            self._im_lm = self._vdevice.create_infer_model(lm_hef_path)

            for im in (self._im_det, self._im_lm):
                for inp in im.inputs:
                    inp.set_format_type(FormatType.FLOAT32)
                for outp in im.outputs:
                    outp.set_format_type(FormatType.FLOAT32)

            self._cim_det_ctx = self._im_det.configure()
            self._cim_lm_ctx = self._im_lm.configure()
            self._cim_det = self._cim_det_ctx.__enter__()
            self._cim_lm = self._cim_lm_ctx.__enter__()

            self._b_det = self._cim_det.create_bindings()
            self._b_lm = self._cim_lm.create_bindings()

            self._det_in_buf = np.empty((192, 192, 3), dtype=np.float32)
            self._lm_in_buf = np.empty((224, 224, 3), dtype=np.float32)
            self._det_outs = {o.name: np.empty(tuple(o.shape), dtype=np.float32) for o in self._im_det.outputs}
            self._lm_outs = {o.name: np.empty(tuple(o.shape), dtype=np.float32) for o in self._im_lm.outputs}

            self._b_det.input().set_buffer(self._det_in_buf)
            for name, buf in self._det_outs.items():
                self._b_det.output(name).set_buffer(buf)

            self._b_lm.input().set_buffer(self._lm_in_buf)
            for name, buf in self._lm_outs.items():
                self._b_lm.output(name).set_buffer(buf)

            self._det_cls8 = next(o.name for o in self._im_det.outputs if tuple(o.shape[-3:]) == (24, 24, 2))
            self._det_reg8 = next(o.name for o in self._im_det.outputs if tuple(o.shape[-3:]) == (24, 24, 36))
            self._det_cls16 = next(o.name for o in self._im_det.outputs if tuple(o.shape[-3:]) == (12, 12, 6))
            self._det_reg16 = next(o.name for o in self._im_det.outputs if tuple(o.shape[-3:]) == (12, 12, 108))

            self._lm_pts_name = "hand_landmarks/fc1"
            if self._lm_pts_name not in self._lm_outs:
                self._lm_pts_name = next(o.name for o in self._im_lm.outputs if tuple(o.shape[-1:]) == (63,))
        except Exception:
            self.close()
            raise

    @staticmethod
    def _pad_to_square(rgb_frame: np.ndarray) -> Tuple[np.ndarray, int, int, int]:
        h, w = rgb_frame.shape[:2]
        if h == w:
            return rgb_frame, 0, 0, h
        side = max(h, w)
        pad_top = (side - h) // 2
        pad_left = (side - w) // 2
        sq = cv2.copyMakeBorder(
            rgb_frame, pad_top, side - h - pad_top, pad_left, side - w - pad_left,
            cv2.BORDER_CONSTANT, value=(0, 0, 0)
        )
        return sq, pad_left, pad_top, side

    def detect_hands(self, rgb_frame: np.ndarray) -> List[List[LandmarkPoint]]:
        """
        執行 Hailo-10H 雙手偵測與 21 關鍵點推論。
        回傳最多 2 隻手的 LandmarkPoint list (正規化至原圖 0..1 座標)。
        """
        orig_h, orig_w = rgb_frame.shape[:2]
        sq_rgb, pad_x, pad_y, sq_side = self._pad_to_square(rgb_frame)

        # 1. Palm Detection on Hailo-10H (192x192)
        resized = cv2.resize(sq_rgb, (192, 192), interpolation=cv2.INTER_LINEAR)
        np.copyto(self._det_in_buf, resized.astype(np.float32))
        self._cim_det.run([self._b_det], 5000)

        cls8 = self._det_outs[self._det_cls8].reshape(1152, 1)
        cls16 = self._det_outs[self._det_cls16].reshape(864, 1)
        reg8 = self._det_outs[self._det_reg8].reshape(1152, 18)
        reg16 = self._det_outs[self._det_reg16].reshape(864, 18)

        raw_scores = np.concatenate([cls8, cls16], axis=0)[:, 0]
        raw_boxes = np.concatenate([reg8, reg16], axis=0)
        probs = 1.0 / (1.0 + np.exp(-np.clip(raw_scores, -30.0, 30.0)))

        valid_mask = probs >= self.score_thresh
        if not np.any(valid_mask):
            return []

        valid_idx = np.where(valid_mask)[0]
        v_probs = probs[valid_idx]
        v_raw = raw_boxes[valid_idx]
        v_anch = self.anchors[valid_idx]

        dec_boxes = np.empty((len(valid_idx), 4), dtype=np.float32)
        dec_boxes[:, 0] = v_anch[:, 0] + v_raw[:, 0] / 192.0
        dec_boxes[:, 1] = v_anch[:, 1] + v_raw[:, 1] / 192.0
        dec_boxes[:, 2] = v_raw[:, 2] / 192.0
        dec_boxes[:, 3] = v_raw[:, 3] / 192.0

        keep_local = _nms_palms(dec_boxes, v_probs, iou_thresh=0.30, max_keep=2)
        results: List[List[LandmarkPoint]] = []

        # 2. 對每個偵測到的手掌執行 224x224 Hand Landmarks on Hailo-10H
        for k_idx in keep_local:
            cx, cy, bw, bh = dec_boxes[k_idx]
            if bw <= 0.01 or bh <= 0.01:
                continue

            kp0_x = v_anch[k_idx, 0] + v_raw[k_idx, 4] / 192.0
            kp0_y = v_anch[k_idx, 1] + v_raw[k_idx, 5] / 192.0
            kp2_x = v_anch[k_idx, 0] + v_raw[k_idx, 8] / 192.0
            kp2_y = v_anch[k_idx, 1] + v_raw[k_idx, 9] / 192.0

            vx = kp2_x - kp0_x
            vy = kp2_y - kp0_y
            ang = math.atan2(vx, -vy)
            rot_deg = -math.degrees(ang)

            rcx = (cx + 0.5 * bw * math.sin(ang)) * sq_side
            rcy = (cy - 0.5 * bh * math.cos(ang)) * sq_side
            roi_side = max(bw, bh) * sq_side * 2.55

            M = cv2.getRotationMatrix2D((rcx, rcy), rot_deg, 224.0 / max(roi_side, 1.0))
            M[0, 2] += 112.0 - rcx
            M[1, 2] += 112.0 - rcy

            crop = cv2.warpAffine(sq_rgb, M, (224, 224), flags=cv2.INTER_LINEAR)
            np.copyto(self._lm_in_buf, crop.astype(np.float32))
            self._cim_lm.run([self._b_lm], 5000)

            pts = self._lm_outs[self._lm_pts_name].reshape(21, 3)
            M_inv = cv2.invertAffineTransform(M)
            xy_sq = (M_inv @ np.vstack([pts[:, 0], pts[:, 1], np.ones(21)])).T

            lm_list = []
            for i in range(21):
                nx = float((xy_sq[i, 0] - pad_x) / orig_w)
                ny = float((xy_sq[i, 1] - pad_y) / orig_h)
                nz = float(pts[i, 2] / 224.0)
                lm_list.append(LandmarkPoint(nx, ny, nz))
            results.append(lm_list)

        return results

    def close(self):
        for ctx_name in ("_cim_lm_ctx", "_cim_det_ctx"):
            ctx = getattr(self, ctx_name, None)
            if ctx is not None:
                try:
                    ctx.__exit__(None, None, None)
                except Exception:
                    pass
                setattr(self, ctx_name, None)
        if getattr(self, "_vdevice_ctx", None) is not None:
            try:
                self._vdevice_ctx.__exit__(None, None, None)
            except Exception:
                pass
            self._vdevice_ctx = None
            self._vdevice = None
```

---

## 2. 多層自動降級手勢辨識執行緒（`hand_detector.py`）

```python
"""
hand_detector.py — 輕量化雙手握拳 / 張開偵測引擎
==================================================
引擎優先順序 (自動降級):
  Tier 4 (首選): Hailo-10H AI 加速器 (Palm + 21 Landmarks HEF)
  Tier 1: MediaPipe GestureRecognizer (Tasks API)
  Tier 2: MediaPipe Hands Lite (Solutions API, complexity=0)
  Tier 3: OpenCV 凸包缺陷法 (HSV 膚色遮罩 -> 凸包 -> 手指縫隙計數，零模型)
"""

import os
import sys
import time
import math
import threading
import urllib.request
from enum import Enum
from typing import List, Optional, Tuple

import numpy as np

os.environ.setdefault("GLOG_minloglevel", "2")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

try:
    import cv2
    OPENCV_AVAILABLE = True
except ImportError:
    OPENCV_AVAILABLE = False

try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
except ImportError:
    MEDIAPIPE_AVAILABLE = False


class HandGesture(Enum):
    UNKNOWN = "Unknown"
    OPEN    = "Open"
    FIST    = "Fist"


HAND_CONNECTIONS = [
    (0,1),(1,2),(2,3),(3,4),
    (0,5),(5,6),(6,7),(7,8),
    (5,9),(9,10),(10,11),(11,12),
    (9,13),(13,14),(14,15),(15,16),
    (13,17),(17,18),(18,19),(19,20),
    (0,17),
]

FINGER_TIPS = [8, 12, 16, 20]
FINGER_MCPS = [5,  9, 13, 17]
WRIST       = 0


def _classify_by_landmarks(landmarks) -> HandGesture:
    """利用 21 個關鍵點判斷握拳/張開 (食指~小指指尖與手腕距離比)"""
    if landmarks is None or len(landmarks) < 21:
        return HandGesture.UNKNOWN

    wrist = landmarks[WRIST]
    open_count = 0
    for tip_idx, mcp_idx in zip(FINGER_TIPS, FINGER_MCPS):
        tip = landmarks[tip_idx]
        mcp = landmarks[mcp_idx]
        d_tip = math.hypot(tip.x - wrist.x, tip.y - wrist.y)
        d_mcp = math.hypot(mcp.x - wrist.x, mcp.y - wrist.y)
        if d_tip > d_mcp * 1.15:
            open_count += 1

    if open_count >= 3:
        return HandGesture.OPEN
    elif open_count <= 1:
        return HandGesture.FIST
    return HandGesture.UNKNOWN


def _assign_hands_by_x(detected_hands: List[Tuple[float, HandGesture, object]]) -> Tuple[HandGesture, HandGesture, object, object]:
    """
    依畫面水平位置 (wrist_x) 將偵測到的手分配為 (left_g, right_g, left_lm, right_lm)。
    鏡像畫面下：螢幕左側 (較小 x) 為左手，螢幕右側 (較大 x) 為右手。
    """
    left_g = right_g = HandGesture.UNKNOWN
    left_lm = right_lm = None

    if not detected_hands:
        return left_g, right_g, left_lm, right_lm

    if len(detected_hands) == 1:
        wx, g, lm = detected_hands[0]
        if wx < 0.5:
            return g, HandGesture.UNKNOWN, lm, None
        return HandGesture.UNKNOWN, g, None, lm

    sorted_hands = sorted(detected_hands[:2], key=lambda item: item[0])
    _, left_g, left_lm   = sorted_hands[0]
    _, right_g, right_lm = sorted_hands[1]
    return left_g, right_g, left_lm, right_lm


# ── Tier 1 — MediaPipe GestureRecognizer (Tasks API) ─────────────────────────

MODEL_URL  = ("https://storage.googleapis.com/mediapipe-models/"
              "gesture_recognizer/gesture_recognizer/float16/latest/"
              "gesture_recognizer.task")
MODEL_DIR  = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "gesture_recognizer.task")

GESTURE_MAP = {
    "Open_Palm":    HandGesture.OPEN,
    "Closed_Fist":  HandGesture.FIST,
    "Victory":      HandGesture.OPEN,
    "ILoveYou":     HandGesture.OPEN,
    "Pointing_Up":  HandGesture.FIST,
    "Thumb_Up":     HandGesture.FIST,
    "Thumb_Down":   HandGesture.FIST,
}


def _download_gesture_model() -> bool:
    if os.path.exists(MODEL_PATH) and os.path.getsize(MODEL_PATH) > 1_000_000:
        return True
    os.makedirs(MODEL_DIR, exist_ok=True)
    try:
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
        return True
    except Exception:
        return False


def _init_tier1():
    if not MEDIAPIPE_AVAILABLE or not (hasattr(mp, "tasks") and hasattr(mp.tasks, "vision")):
        return None
    try:
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision as mp_vision

        if not _download_gesture_model():
            return None

        base_opts = mp_python.BaseOptions(model_asset_path=MODEL_PATH)
        opts = mp_vision.GestureRecognizerOptions(
            base_options=base_opts,
            running_mode=mp_vision.RunningMode.IMAGE,
            num_hands=2,
            min_hand_detection_confidence=0.45,
            min_hand_presence_confidence=0.45,
            min_tracking_confidence=0.45,
        )
        return mp_vision.GestureRecognizer.create_from_options(opts)
    except Exception:
        return None


def _infer_tier1(engine, rgb_frame) -> Tuple[HandGesture, HandGesture, object, object]:
    mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
    result = engine.recognize(mp_img)

    detected = []
    if result.hand_landmarks:
        gestures_list = result.gestures or []
        for idx, hand_lm in enumerate(result.hand_landmarks):
            g_name = gestures_list[idx][0].category_name if (idx < len(gestures_list) and gestures_list[idx]) else ""
            gesture = GESTURE_MAP.get(g_name, HandGesture.UNKNOWN)
            if gesture == HandGesture.UNKNOWN:
                gesture = _classify_by_landmarks(hand_lm)
            wrist_x = hand_lm[WRIST].x if len(hand_lm) > 0 else 0.5
            detected.append((wrist_x, gesture, hand_lm))

    return _assign_hands_by_x(detected)


# ── Tier 2 — MediaPipe Hands Lite (Solutions API) ────────────────────────────

def _init_tier2():
    if not MEDIAPIPE_AVAILABLE or not (hasattr(mp, "solutions") and hasattr(mp.solutions, "hands")):
        return None
    try:
        return mp.solutions.hands.Hands(
            static_image_mode=False,
            max_num_hands=2,
            model_complexity=0,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )
    except Exception:
        return None


def _infer_tier2(engine, rgb_frame) -> Tuple[HandGesture, HandGesture, object, object]:
    result = engine.process(rgb_frame)
    detected = []
    if result.multi_hand_landmarks:
        for hand_lm in result.multi_hand_landmarks:
            lm = hand_lm.landmark
            gesture = _classify_by_landmarks(lm)
            wrist_x = lm[WRIST].x if len(lm) > 0 else 0.5
            detected.append((wrist_x, gesture, lm))
    return _assign_hands_by_x(detected)


# ── Tier 3 — OpenCV 凸包缺陷法 (零模型，純演算法) ──────────────────────────────

SKIN_HSV_LOWER1 = np.array([0,   30,  60],  dtype=np.uint8)
SKIN_HSV_UPPER1 = np.array([20, 255, 255],  dtype=np.uint8)
SKIN_HSV_LOWER2 = np.array([160, 30,  60],  dtype=np.uint8)
SKIN_HSV_UPPER2 = np.array([180, 255, 255], dtype=np.uint8)

_MORPH_KERNEL = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)) if OPENCV_AVAILABLE else None


def _skin_mask(rgb_frame) -> Optional[np.ndarray]:
    if not OPENCV_AVAILABLE:
        return None
    bgr  = cv2.cvtColor(rgb_frame, cv2.COLOR_RGB2BGR)
    hsv  = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    m1   = cv2.inRange(hsv, SKIN_HSV_LOWER1, SKIN_HSV_UPPER1)
    m2   = cv2.inRange(hsv, SKIN_HSV_LOWER2, SKIN_HSV_UPPER2)
    mask = cv2.bitwise_or(m1, m2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN,  _MORPH_KERNEL, iterations=1)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, _MORPH_KERNEL, iterations=2)
    return mask


def _count_finger_gaps(contour) -> int:
    if len(contour) < 10:
        return 0
    hull = cv2.convexHull(contour, returnPoints=False)
    if hull is None or len(hull) < 3:
        return 0
    try:
        defects = cv2.convexityDefects(contour, hull)
    except cv2.error:
        return 0
    if defects is None:
        return 0

    count = 0
    for d in defects:
        s, e, f, depth = d[0]
        if (depth / 256.0) < 15:
            continue
        start = tuple(contour[s][0])
        end   = tuple(contour[e][0])
        far   = tuple(contour[f][0])
        a = math.hypot(end[0] - start[0], end[1] - start[1])
        b = math.hypot(far[0] - start[0], far[1] - start[1])
        c = math.hypot(end[0] - far[0],   end[1] - far[1])
        if b * c == 0:
            continue
        cos_angle = (b**2 + c**2 - a**2) / (2 * b * c)
        angle = math.degrees(math.acos(max(-1.0, min(1.0, cos_angle))))
        if angle < 90:
            count += 1
    return count


def _find_two_hands_regions(mask) -> List[np.ndarray]:
    cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cnts = sorted(cnts, key=cv2.contourArea, reverse=True)
    return [c for c in cnts[:2] if cv2.contourArea(c) > 3000]


def _classify_contour(contour) -> HandGesture:
    gaps = _count_finger_gaps(contour)
    if gaps >= 3:
        return HandGesture.OPEN
    elif gaps <= 1:
        return HandGesture.FIST
    return HandGesture.UNKNOWN


def _split_lr(contours, frame_width: int):
    left_c = right_c = None
    for c in contours:
        M = cv2.moments(c)
        if M["m00"] == 0:
            continue
        cx = int(M["m10"] / M["m00"])
        if cx < frame_width // 2:
            if left_c is None or cv2.contourArea(c) > cv2.contourArea(left_c):
                left_c = c
        else:
            if right_c is None or cv2.contourArea(c) > cv2.contourArea(right_c):
                right_c = c
    return left_c, right_c


def _infer_tier3(rgb_frame) -> Tuple[HandGesture, HandGesture]:
    if not OPENCV_AVAILABLE:
        return HandGesture.UNKNOWN, HandGesture.UNKNOWN
    h, w = rgb_frame.shape[:2]
    mask = _skin_mask(rgb_frame)
    if mask is None:
        return HandGesture.UNKNOWN, HandGesture.UNKNOWN
    contours = _find_two_hands_regions(mask)
    left_c, right_c = _split_lr(contours, w)
    left_g  = _classify_contour(left_c)  if left_c  is not None else HandGesture.UNKNOWN
    right_g = _classify_contour(right_c) if right_c is not None else HandGesture.UNKNOWN
    return left_g, right_g


def draw_tier3_debug(rgb_frame, mask):
    if not OPENCV_AVAILABLE or mask is None:
        return
    h, w = rgb_frame.shape[:2]
    contours = _find_two_hands_regions(mask)
    left_c, right_c = _split_lr(contours, w)
    for c, col, tag in [(left_c, (0, 230, 255), "L"), (right_c, (255, 80, 120), "R")]:
        if c is not None:
            cv2.drawContours(rgb_frame, [c], -1, col, 2)
            hull = cv2.convexHull(c)
            cv2.drawContours(rgb_frame, [hull], -1, (255, 255, 255), 1)
            M = cv2.moments(c)
            if M["m00"] > 0:
                cx, cy = int(M["m10"] / M["m00"]), int(M["m01"] / M["m00"])
                cv2.putText(rgb_frame, tag, (cx - 8, cy), cv2.FONT_HERSHEY_SIMPLEX, 0.7, col, 2)


# ── Tier 4 (NPU 首選) — Hailo-10H AI 加速器 ───────────────────────────────────

DET_HEF_PATH = os.path.join(MODEL_DIR, "hand_detector_h10.hef")
LM_HEF_PATH  = os.path.join(MODEL_DIR, "hand_landmarks_h10.hef")


def _init_tier_hailo():
    try:
        from hailo_backend import HailoHandEngine, HAILO_AVAILABLE
        if not HAILO_AVAILABLE:
            return None
        if not (os.path.exists(DET_HEF_PATH) and os.path.exists(LM_HEF_PATH)):
            return None
        return HailoHandEngine(DET_HEF_PATH, LM_HEF_PATH, score_thresh=0.45)
    except Exception:
        return None


def _infer_tier_hailo(engine, rgb_frame) -> Tuple[HandGesture, HandGesture, object, object]:
    hand_lms = engine.detect_hands(rgb_frame)
    detected = []
    for lm in hand_lms:
        gesture = _classify_by_landmarks(lm)
        wrist_x = lm[WRIST].x if len(lm) > 0 else 0.5
        detected.append((wrist_x, gesture, lm))
    return _assign_hands_by_x(detected)


def draw_hand_skeleton(rgb_frame, landmarks, gesture: HandGesture, side_tag: str = ""):
    if not OPENCV_AVAILABLE or landmarks is None:
        return
    h, w = rgb_frame.shape[:2]
    coords = [(int(lm.x * w), int(lm.y * h)) for lm in landmarks]

    if gesture == HandGesture.OPEN:
        line_col, dot_col = (0, 220, 255), (40, 255, 100)
    elif gesture == HandGesture.FIST:
        line_col, dot_col = (255, 70, 50), (255, 210, 30)
    else:
        line_col, dot_col = (140, 140, 150), (180, 180, 190)

    for s, e in HAND_CONNECTIONS:
        if s < len(coords) and e < len(coords):
            cv2.line(rgb_frame, coords[s], coords[e], line_col, 2, cv2.LINE_AA)
    for cx, cy in coords:
        cv2.circle(rgb_frame, (cx, cy), 4, dot_col, -1, cv2.LINE_AA)
        cv2.circle(rgb_frame, (cx, cy), 5, (255, 255, 255), 1, cv2.LINE_AA)

    if side_tag and len(coords) > 0:
        wx, wy = coords[0]
        label = f"{side_tag}:{'OPEN' if gesture == HandGesture.OPEN else 'FIST' if gesture == HandGesture.FIST else '?'}"
        cv2.putText(rgb_frame, label, (max(4, wx - 25), min(h - 8, wy + 22)),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, line_col, 2, cv2.LINE_AA)


class HandCaptureThread(threading.Thread):
    """影像擷取 + 非同步手勢辨識 (四層自動降級)"""

    def __init__(
        self,
        source:        str = "recamera",
        recamera_host: str = os.environ.get("RECAMERA_HOST", "192.168.1.100"),
        recamera_port: int = int(os.environ.get("RECAMERA_PORT", "8090")),
        camera_index:  int = 0,
        width:         int = 640,
        height:        int = 480,
        max_hands:     int = 2,
        engine_tier:   int = 0,
    ):
        super().__init__(daemon=True)
        self.source        = source
        self.recamera_host = recamera_host
        self.recamera_port = recamera_port
        self.camera_index  = camera_index
        self.width         = width
        self.height        = height
        self.max_hands     = max_hands
        self.engine_tier   = engine_tier

        self.running       = False
        self.lock          = threading.Lock()
        self.latest_raw_frame = None
        self.latest_frame     = None
        self.is_connected     = False
        self.frame_id         = 0
        self.infer_id         = 0
        self.active_tier      = 0

        self.hand_gestures  = [HandGesture.UNKNOWN, HandGesture.UNKNOWN]
        self.hand_landmarks = [None, None]
        self._recamera_receiver = None

    def _init_engine(self):
        force = self.engine_tier
        if force in (0, 4):
            eng = _init_tier_hailo()
            if eng:
                return eng, 4
        if force in (0, 1):
            eng = _init_tier1()
            if eng:
                return eng, 1
        if force in (0, 2):
            eng = _init_tier2()
            if eng:
                return eng, 2
        if force in (0, 3) and OPENCV_AVAILABLE:
            return None, 3
        return None, 0

    def _inference_worker(self):
        engine, tier = self._init_engine()
        self.active_tier = tier

        last_processed_fid = -1
        while self.running:
            raw = None
            fid = -1
            with self.lock:
                if self.latest_raw_frame is not None and self.frame_id != last_processed_fid:
                    raw = self.latest_raw_frame.copy()
                    fid = self.frame_id

            if raw is None:
                time.sleep(0.01)
                continue

            last_processed_fid = fid
            left_g = right_g = HandGesture.UNKNOWN
            left_lm = right_lm = None
            display = raw.copy()

            try:
                if tier == 4:
                    left_g, right_g, left_lm, right_lm = _infer_tier_hailo(engine, raw)
                    if left_lm:  draw_hand_skeleton(display, left_lm, left_g, "L")
                    if right_lm: draw_hand_skeleton(display, right_lm, right_g, "R")
                elif tier == 1:
                    left_g, right_g, left_lm, right_lm = _infer_tier1(engine, raw)
                    if left_lm:  draw_hand_skeleton(display, left_lm, left_g, "L")
                    if right_lm: draw_hand_skeleton(display, right_lm, right_g, "R")
                elif tier == 2:
                    left_g, right_g, left_lm, right_lm = _infer_tier2(engine, raw)
                    if left_lm:  draw_hand_skeleton(display, left_lm, left_g, "L")
                    if right_lm: draw_hand_skeleton(display, right_lm, right_g, "R")
                elif tier == 3:
                    left_g, right_g = _infer_tier3(raw)
                    draw_tier3_debug(display, _skin_mask(raw))
            except Exception as e:
                print(f"[手勢引擎T{tier}] 辨識錯誤: {e}")

            if OPENCV_AVAILABLE:
                dh, dw = display.shape[:2]
                cv2.line(display, (dw // 2, 0), (dw // 2, dh), (60, 70, 90), 1)
                tier_label = "HAILO-10H" if tier == 4 else f"T{tier}"
                cv2.putText(display, tier_label, (6, dh - 8),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.45, (140, 200, 255), 1, cv2.LINE_AA)

            with self.lock:
                self.hand_gestures  = [left_g, right_g]
                self.hand_landmarks = [left_lm, right_lm]
                self.latest_frame   = display
                self.infer_id      += 1

        if engine and hasattr(engine, "close"):
            try:
                engine.close()
            except Exception:
                pass

    def run(self):
        cap = None
        if self.source == "recamera":
            try:
                from recamera_receiver import ReCameraReceiver
                self._recamera_receiver = ReCameraReceiver(host=self.recamera_host, port=self.recamera_port)
                self._recamera_receiver.start()
            except Exception:
                self.source = "none"
        elif self.source == "webcam":
            cap = cv2.VideoCapture(self.camera_index)
            if cap.isOpened():
                cap.set(cv2.CAP_PROP_FRAME_WIDTH,  self.width)
                cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
                cap.set(cv2.CAP_PROP_FPS, 30)
            else:
                cap.release()
                cap = None
                try:
                    from recamera_receiver import ReCameraReceiver
                    self._recamera_receiver = ReCameraReceiver(host=self.recamera_host, port=self.recamera_port)
                    self._recamera_receiver.start()
                    self.source = "recamera"
                except Exception:
                    self.source = "none"

        self.running = True
        threading.Thread(target=self._inference_worker, name="HandInferWorker", daemon=True).start()

        last_rc_count = -1
        while self.running:
            frame_bgr = None
            connected = False
            if self.source == "recamera" and self._recamera_receiver:
                frame_bgr, _, connected, new_count = self._recamera_receiver.get_latest_frame_if_new(last_rc_count)
                if frame_bgr is not None:
                    last_rc_count = new_count
            elif cap is not None:
                ret, frame_bgr = cap.read()
                connected = ret

            if self.source == "none":
                time.sleep(0.1)
                with self.lock:
                    self.is_connected = True
                continue

            if frame_bgr is None:
                with self.lock:
                    self.is_connected = connected
                time.sleep(0.008)
                continue

            frame_bgr = cv2.flip(frame_bgr, 1)
            rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            with self.lock:
                self.latest_raw_frame = rgb
                self.is_connected     = connected
                self.frame_id        += 1
            time.sleep(0.008)

        if self._recamera_receiver:
            self._recamera_receiver.stop()
        if cap is not None:
            cap.release()

    def get_latest_data(self):
        with self.lock:
            return self.latest_frame, self.hand_gestures[0], self.hand_gestures[1], self.is_connected, self.infer_id

    def stop(self):
        self.running = False
```

