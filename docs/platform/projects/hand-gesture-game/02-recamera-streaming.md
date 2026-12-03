# 模組 2：抗卡頓 WebSocket 串流接收器（`recamera_receiver.py`）

針對無線影像串流在互動體感應用上最常見的 **「緩衝積壓延遲（Bufferbloat）」** 與 **「Wi-Fi 假死無聲斷線」** 問題，本模組透過三個工程手段確保影像延遲穩定壓在數十毫秒內：

1. **Socket 層關閉 Nagle 演算法 (`TCP_NODELAY = 1`)**。
2. **生產者／消費者解耦＋Drop-Oldest 策略**：接收執行緒只原子替換最新 Base64 字串，解碼執行緒永遠只解碼最新一幀，避免舊幀排隊雪崩。
3. **主動停頓看門狗（Stall Watchdog, `1.8s`）**：不必等作業系統 TCP/WebSocket 長逾時即可在 `0.3s` 內快速斷線重連。

> 🔒 **去敏處理說明**：預設連線 Host 已改為可注入之通用區段或環境變數 `RECAMERA_HOST`。

```python
"""
reCamera 影像接收器模組 (抗卡頓低延遲 WebSocket 串流接收與解碼)
==================================================================
針對 WiFi 串流卡頓／爆衝問題進行三大優化:
  1. TCP_NODELAY = 1 減少封包合併延遲
  2. 接收與解碼解耦 (Drop-Oldest / Latest-Only):
     WebSocket 執行緒只保留最新一幀 Base64，若網路突發爆衝自動丟棄舊幀，
     避免積壓舊畫面造成延遲與卡頓。
  3. 主動卡頓看門狗 (1.8s Stall Watchdog):
     若超過 1.8 秒未收到任何影格，主動關閉並立即重連 (0.3s)，不必苦等 15 秒 ping timeout。
"""

import os
import time
import json
import socket
import base64
import threading
import numpy as np
import cv2

try:
    import websocket
    WEBSOCKET_AVAILABLE = True
except ImportError:
    WEBSOCKET_AVAILABLE = False


class ReCameraReceiver:
    """
    網路攝影機即時影像接收客戶端 (低延遲抗卡頓版)
    """

    STALL_TIMEOUT_SEC = 1.8   # 超過此秒數無新訊息即主動斷線重連
    ALIVE_GRACE_SEC   = 3.5   # UI 連線燈號寬限時間 (涵蓋短暫重連)

    def __init__(self, host: str = os.environ.get("RECAMERA_HOST", "192.168.1.100"), port: int = 8090):
        self.host = host
        self.port = port
        self.ws_url = f"ws://{host}:{port}"

        self.running = False
        self.connected = False
        self.ws = None
        self.thread = None
        self.decode_thread = None
        self.watchdog_thread = None
        self.lock = threading.Lock()
        self.decode_event = threading.Event()

        # 待解碼緩衝 (只保留最新一幀，自動丟棄積壓舊幀)
        self._pending_b64 = None
        self._pending_boxes = []
        self._pending_seq = 0

        # 已解碼影像快取
        self.latest_frame = None       # BGR numpy array
        self.latest_boxes = []
        self.frame_count = 0
        self.last_frame_time = 0.0
        self.last_msg_time = 0.0

    def _on_message(self, ws, message):
        """只擷取最新 Base64 字串並喚醒解碼執行緒，不在此阻塞做 imdecode"""
        try:
            data = json.loads(message)
            inner_data = data.get("data", {}) if isinstance(data.get("data"), dict) else {}
            image_b64 = inner_data.get("image") or data.get("image")
            boxes = inner_data.get("boxes") or data.get("boxes") or []

            if image_b64:
                with self.lock:
                    self._pending_b64 = image_b64
                    self._pending_boxes = boxes
                    self._pending_seq += 1
                    self.last_msg_time = time.time()
                    self.connected = True
                self.decode_event.set()
        except Exception:
            pass

    def _decode_loop(self):
        """獨立解碼執行緒：永遠只解碼最新一幀"""
        last_seq = -1
        while self.running:
            self.decode_event.wait(timeout=0.2)
            self.decode_event.clear()

            with self.lock:
                if self._pending_b64 is None or self._pending_seq == last_seq:
                    continue
                b64_str = self._pending_b64
                boxes = self._pending_boxes
                last_seq = self._pending_seq

            try:
                img_bytes = base64.b64decode(b64_str)
                nparr = np.frombuffer(img_bytes, np.uint8)
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                if frame is not None:
                    with self.lock:
                        self.latest_frame = frame
                        self.latest_boxes = boxes
                        self.frame_count += 1
                        self.last_frame_time = time.time()
            except Exception:
                pass

    def _watchdog_loop(self):
        """主動偵測無聲斷線 / 網路卡死，快速重連"""
        while self.running:
            time.sleep(0.5)
            if not self.running:
                break
            ws_ref = self.ws
            with self.lock:
                last_msg = self.last_msg_time
                is_conn = self.connected
            if is_conn and ws_ref is not None and (time.time() - last_msg > self.STALL_TIMEOUT_SEC):
                print(f"[StreamReceiver] 串流停頓超過 {self.STALL_TIMEOUT_SEC}s，主動重連中...")
                with self.lock:
                    self.connected = False
                try:
                    ws_ref.close()
                except Exception:
                    pass

    def _on_error(self, ws, error):
        with self.lock:
            self.connected = False

    def _on_close(self, ws, close_status_code, close_msg):
        with self.lock:
            self.connected = False

    def _on_open(self, ws):
        with self.lock:
            self.connected = True
            self.last_msg_time = time.time()
        print(f"[StreamReceiver] 已成功連線至串流節點: {self.ws_url}")

    def _worker_loop(self):
        """WebSocket 背景接收與快速重連迴圈"""
        sockopt = [(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)]
        while self.running:
            try:
                with self.lock:
                    self.last_msg_time = time.time()
                self.ws = websocket.WebSocketApp(
                    self.ws_url,
                    on_open=self._on_open,
                    on_message=self._on_message,
                    on_error=self._on_error,
                    on_close=self._on_close,
                )
                self.ws.run_forever(ping_interval=4, ping_timeout=2, sockopt=sockopt)
            except Exception:
                with self.lock:
                    self.connected = False

            if self.running:
                time.sleep(0.3)

    def start(self):
        """啟動影像接收、解碼與看門狗執行緒"""
        if not WEBSOCKET_AVAILABLE:
            print("[StreamReceiver 警告] websocket-client 未安裝，無法啟動串流！")
            return False

        if self.running:
            return True

        self.running = True
        self.decode_thread = threading.Thread(target=self._decode_loop, name="StreamDecode", daemon=True)
        self.watchdog_thread = threading.Thread(target=self._watchdog_loop, name="StreamWatchdog", daemon=True)
        self.thread = threading.Thread(target=self._worker_loop, name="StreamWS", daemon=True)
        self.decode_thread.start()
        self.watchdog_thread.start()
        self.thread.start()
        print(f"[StreamReceiver] 低延遲影像接收器已啟動，目標: {self.ws_url}")
        return True

    def stop(self):
        """停止接收"""
        self.running = False
        with self.lock:
            self.connected = False
        self.decode_event.set()
        if self.ws:
            try:
                self.ws.close()
            except Exception:
                pass
        for t in (self.thread, self.decode_thread, self.watchdog_thread):
            if t and t.is_alive():
                t.join(timeout=1.0)
        print("[StreamReceiver] 影像接收器已關閉")

    def get_latest_frame(self):
        """回傳: (frame_bgr, boxes, is_connected)"""
        with self.lock:
            is_alive = self.connected and (time.time() - self.last_frame_time < self.ALIVE_GRACE_SEC)
            frame_copy = self.latest_frame.copy() if self.latest_frame is not None else None
            return frame_copy, list(self.latest_boxes), is_alive

    def get_latest_frame_if_new(self, last_count: int):
        """僅在有新影格時才複製回傳，避免無謂記憶體拷貝: (frame_bgr_or_None, boxes, is_connected, frame_count)"""
        with self.lock:
            is_alive = self.connected and (time.time() - self.last_frame_time < self.ALIVE_GRACE_SEC)
            if self.latest_frame is None or self.frame_count == last_count:
                return None, [], is_alive, self.frame_count
            return self.latest_frame.copy(), list(self.latest_boxes), is_alive, self.frame_count
```

