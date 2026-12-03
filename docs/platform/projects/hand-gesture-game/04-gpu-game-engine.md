# 模組 4：VideoCore VII GPU 遊戲引擎與雙軌渲染（`game.py`）

`game.py` 實作了遊戲主迴圈、雙軌音符譜面產生器（`BPM = 96.0`）、Edge-Triggered 節奏判定時間窗，以及 **`RenderBackend`** 雙模硬體渲染抽象層：

- 在支援 `pygame._sdl2.video` 的嵌入式環境（如 Raspberry Pi 5 VideoCore VII OpenGL ES 2.0）自動啟用硬體 Texture 快取（`_text_cache` / `_sprite_cache`）。
- 在不支援 SDL2 Renderer 的環境無縫回退至標準軟體 Surface 繪製。

> 🔒 **去敏處理說明**：預設連線 Host 與專案抬頭均已改為環境變數與通用描述，無內部硬體代號或私人網段。

```python
"""
HandGestureGame — 雙手分軌節奏音樂遊戲 (VideoCore VII GPU 加速版)
====================================================================
專為 800x600 Edge MEMS Optical Display + Network Camera + Hailo-10H NPU 設計。
"""

import os
import sys
import time
import math
import queue
import subprocess
from typing import List, Tuple, Dict

import cv2
import pygame

try:
    import pygame._sdl2.video as sdl2_video
    SDL2_GPU_AVAILABLE = True
except Exception:
    sdl2_video = None
    SDL2_GPU_AVAILABLE = False

from hand_detector import HandCaptureThread, HandGesture

# ─── 顯示規格與雙軌佈局 ───────────────────────────────────────────────────────
SCREEN_W = 800
SCREEN_H = 600
FPS      = 60

TRACK_L_Y  = 195
TRACK_R_Y  = 345
HIT_X      = 115
SPAWN_X    = 785
APPEAR_T   = 2.6

PERFECT_WIN = 0.14
GREAT_WIN   = 0.26
GOOD_WIN    = 0.45

# ─── 色彩與軌道設定 ───────────────────────────────────────────────────────────
C_BG        = (8,  10, 20)
C_WHITE     = (255, 255, 255)
C_GOLD      = (255, 215, 30)
C_GREEN     = (40,  255, 110)
C_CYAN      = (0,   230, 255)
C_RED       = (255, 70,  90)
C_ORANGE    = (255, 150, 30)
C_GRAY      = (130, 140, 160)
C_DIM       = (70,  80,  100)
C_DARK      = (18,  22,  36)
C_TRACK_L   = (8,   48,  72)
C_TRACK_R   = (68,  18,  38)

NOTE_OPEN = "OPEN"
NOTE_FIST = "FIST"
NOTE_COLOR = {NOTE_OPEN: C_CYAN, NOTE_FIST: C_RED}

TRACK_LEFT  = "L"
TRACK_RIGHT = "R"
TRACK_Y     = {TRACK_LEFT: TRACK_L_Y, TRACK_RIGHT: TRACK_R_Y}
TRACK_COLOR = {TRACK_LEFT: C_TRACK_L, TRACK_RIGHT: C_TRACK_R}
TRACK_EDGE  = {TRACK_LEFT: C_CYAN,    TRACK_RIGHT: C_RED}
TRACK_LABEL = {TRACK_LEFT: "LEFT HAND (左手)", TRACK_RIGHT: "RIGHT HAND (右手)"}

_FONT_CACHE = {}


def get_font(size: int, bold: bool = False) -> pygame.font.Font:
    key = (size, bold)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    base = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(base, "assets", "fonts", "wqy-microhei.ttc"),
        os.path.join(base, "assets", "fonts", "msjh.ttc"),
        "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    ]
    font = None
    for p in candidates:
        if os.path.exists(p):
            try:
                font = pygame.font.Font(p, size)
                break
            except Exception:
                pass
    if font is None:
        font = pygame.font.Font(None, size)
    _FONT_CACHE[key] = font
    return font


def draw_palm_icon(surf: pygame.Surface, cx: int, cy: int, size: int, color: tuple):
    r_palm = max(4, int(size * 0.28))
    palm_y = cy + int(size * 0.16)
    pygame.draw.circle(surf, color, (cx, palm_y), r_palm)
    finger_specs = [(-135, 0.56), (-105, 0.72), (-90, 0.78), (-73, 0.72), (-52, 0.60)]
    w_finger = max(2, int(size * 0.12))
    for deg, length_ratio in finger_specs:
        rad = math.radians(deg)
        sx = cx + int(math.cos(rad) * r_palm * 0.6)
        sy = palm_y + int(math.sin(rad) * r_palm * 0.6)
        ex = cx + int(math.cos(rad) * size * length_ratio)
        ey = palm_y + int(math.sin(rad) * size * length_ratio)
        pygame.draw.line(surf, color, (sx, sy), (ex, ey), w_finger)
        pygame.draw.circle(surf, color, (ex, ey), max(1, w_finger // 2))


def draw_fist_icon(surf: pygame.Surface, cx: int, cy: int, size: int, color: tuple):
    bw = max(10, int(size * 0.76))
    bh = max(10, int(size * 0.66))
    bx = cx - bw // 2
    by = cy - bh // 2 + int(size * 0.06)
    pygame.draw.rect(surf, color, (bx, by, bw, bh), border_radius=max(3, size // 6))
    pygame.draw.rect(surf, C_WHITE, (bx, by, bw, bh), 2, border_radius=max(3, size // 6))
    seg_w = bw // 4
    for i in range(1, 4):
        lx = bx + i * seg_w
        pygame.draw.line(surf, C_BG, (lx, by + 2), (lx, by + int(bh * 0.45)), 2)
    pygame.draw.line(surf, C_BG, (bx + 4, by + int(bh * 0.52)), (bx + bw - 4, by + int(bh * 0.52)), 2)


class RenderBackend:
    """封裝 SDL2 GPU Renderer (VideoCore VII OpenGL ES 2.0) 與 Surface 後端"""

    def __init__(self, width: int, height: int, fullscreen: bool = False):
        self.width = width
        self.height = height
        self.fullscreen = fullscreen
        self.is_gpu = False
        self.window = None
        self.renderer = None
        self.screen = None
        self._text_cache: Dict[tuple, Tuple[object, int, int]] = {}
        self._sprite_cache: Dict[str, Tuple[object, int, int]] = {}
        self._cam_tex = None
        self._cam_surf = None

    def init(self):
        if SDL2_GPU_AVAILABLE:
            try:
                drivers = [d.name for d in sdl2_video.get_drivers()]
                drv_idx = drivers.index("opengles2") if "opengles2" in drivers else (
                    drivers.index("opengl") if "opengl" in drivers else -1
                )
                self.window = sdl2_video.Window(
                    "Hand Gesture Rhythm Game [GPU Accelerated]",
                    size=(self.width, self.height),
                    position=(0, 0),
                    borderless=True,
                )
                if self.fullscreen:
                    self.window.set_fullscreen(True)
                self.renderer = sdl2_video.Renderer(
                    self.window, index=drv_idx, accelerated=True, vsync=False
                )
                self.is_gpu = True
                return
            except Exception:
                if self.window is not None:
                    try:
                        self.window.destroy()
                    except Exception:
                        pass
                    self.window = None

        flags = pygame.NOFRAME | (pygame.FULLSCREEN if self.fullscreen else 0)
        self.screen = pygame.display.set_mode((self.width, self.height), flags)

    def _to_item(self, surf: pygame.Surface):
        if self.is_gpu:
            return sdl2_video.Texture.from_surface(self.renderer, surf), surf.get_width(), surf.get_height()
        return surf, surf.get_width(), surf.get_height()

    def clear(self, color=C_BG):
        if self.is_gpu:
            self.renderer.draw_color = (*color, 255)
            self.renderer.clear()
        else:
            self.screen.fill(color)

    def present(self):
        if self.is_gpu:
            self.renderer.present()
        else:
            pygame.display.flip()

    def fill_rect(self, rect, color, alpha=255):
        if self.is_gpu:
            if alpha < 255:
                self.renderer.draw_blend_mode = 1
            self.renderer.draw_color = (*color, alpha)
            self.renderer.fill_rect(rect)
            if alpha < 255:
                self.renderer.draw_blend_mode = 0
        else:
            if alpha < 255:
                s = pygame.Surface((rect[2], rect[3]), pygame.SRCALPHA)
                s.fill((*color, alpha))
                self.screen.blit(s, (rect[0], rect[1]))
            else:
                pygame.draw.rect(self.screen, color, rect)

    def draw_rect(self, rect, color, width=1):
        if self.is_gpu:
            self.renderer.draw_color = (*color, 255)
            x, y, w, h = rect
            for i in range(width):
                self.renderer.draw_rect((x + i, y + i, max(1, w - 2 * i), max(1, h - 2 * i)))
        else:
            pygame.draw.rect(self.screen, color, rect, width)

    def draw_line(self, p1, p2, color):
        if self.is_gpu:
            self.renderer.draw_color = (*color, 255)
            self.renderer.draw_line(p1, p2)
        else:
            pygame.draw.line(self.screen, color, p1, p2, 1)

    def get_text_item(self, text: str, font_size: int, bold: bool, color: tuple):
        key = (text, font_size, bold, color)
        item = self._text_cache.get(key)
        if item is not None:
            return item
        if len(self._text_cache) > 256:
            self._text_cache.clear()
        surf = get_font(font_size, bold).render(text, True, color)
        item = self._to_item(surf)
        self._text_cache[key] = item
        return item

    def draw_text(self, text: str, font_size: int, bold: bool, color: tuple,
                  pos: tuple, center: bool = False, midright: bool = False, alpha: int = 255):
        obj, w, h = self.get_text_item(text, font_size, bold, color)
        if center:
            x, y = pos[0] - w // 2, pos[1] - h // 2
        elif midright:
            x, y = pos[0] - w, pos[1] - h // 2
        else:
            x, y = pos[0], pos[1]
        self._blit_item(obj, (x, y, w, h), alpha=alpha)

    def get_sprite(self, key: str, builder_fn):
        item = self._sprite_cache.get(key)
        if item is None:
            item = self._to_item(builder_fn())
            self._sprite_cache[key] = item
        return item

    def draw_sprite(self, key: str, builder_fn, cx: int, cy: int,
                    scale: float = 1.0, color_mod: tuple = None, alpha: int = 255):
        obj, w, h = self.get_sprite(key, builder_fn)
        dw, dh = max(1, int(w * scale)), max(1, int(h * scale))
        self._blit_item(obj, (cx - dw // 2, cy - dh // 2, dw, dh), color_mod=color_mod, alpha=alpha)

    def _blit_item(self, obj, dst, color_mod=None, alpha=255):
        if self.is_gpu:
            if color_mod is not None:
                obj.color = color_mod
            obj.alpha = alpha
            obj.draw(dstrect=dst)
        else:
            surf = obj
            if dst[2] != surf.get_width() or dst[3] != surf.get_height():
                surf = pygame.transform.scale(surf, (dst[2], dst[3]))
            if alpha < 255:
                surf = surf.copy()
                surf.set_alpha(alpha)
            self.screen.blit(surf, (dst[0], dst[1]))

    def update_camera_frame(self, rgb_frame):
        resized = cv2.resize(rgb_frame, (220, 165), interpolation=cv2.INTER_NEAREST)
        surf = pygame.image.frombuffer(resized.tobytes(), (220, 165), "RGB")
        if self.is_gpu:
            if self._cam_tex is None:
                self._cam_tex = sdl2_video.Texture.from_surface(self.renderer, surf)
            else:
                self._cam_tex.update(surf)
        else:
            self._cam_surf = surf

    def draw_camera_frame(self, px: int, py: int, pw: int, ph: int) -> bool:
        if self.is_gpu:
            if self._cam_tex is None:
                return False
            self._cam_tex.draw(dstrect=(px, py, pw, ph))
            return True
        if self._cam_surf is None:
            return False
        self.screen.blit(self._cam_surf, (px, py))
        return True

    def destroy(self):
        self._text_cache.clear()
        self._sprite_cache.clear()
        self._cam_tex = None
        if self.window is not None:
            try:
                self.window.destroy()
            except Exception:
                pass
            self.window = None


class Note:
    def __init__(self, track: str, note_type: str, beat_time: float):
        self.track = track
        self.note_type = note_type
        self.beat_time = beat_time
        self.judged = False
        self.result = ""

    @property
    def spawn_time(self):
        return self.beat_time - APPEAR_T

    def x_at(self, song_time: float) -> int:
        progress = (song_time - self.spawn_time) / APPEAR_T
        return int(SPAWN_X + (HIT_X - SPAWN_X) * progress)


class FloatText:
    def __init__(self, text, color, x, y, dur=0.65):
        self.text, self.color = text, color
        self.x, self.y = x, y
        self.start = time.time()
        self.dur = dur

    def draw(self, gfx: RenderBackend):
        t = time.time() - self.start
        if t > self.dur:
            return False
        a = max(0, min(255, int(255 * (1 - t / self.dur))))
        dy = int(-40 * (t / self.dur))
        gfx.draw_text(self.text, 22, True, self.color, (self.x, self.y + dy), center=True, alpha=a)
        return True


class HitRing:
    def __init__(self, x, y, color):
        self.x, self.y = x, y
        self.color = color
        self.start = time.time()
        self.dur = 0.30

    @staticmethod
    def _build_ring_surf():
        s = pygame.Surface((130, 130), pygame.SRCALPHA)
        pygame.draw.circle(s, (255, 255, 255, 255), (65, 65), 60, 5)
        return s

    def draw(self, gfx: RenderBackend):
        t = time.time() - self.start
        if t > self.dur:
            return False
        p = t / self.dur
        gfx.draw_sprite("hit_ring", self._build_ring_surf, self.x, self.y,
                        scale=0.48 + 0.52 * p, color_mod=self.color,
                        alpha=max(0, min(255, int(255 * (1 - p)))))
        return True


def generate_chart(song_duration: float = 48.0, bpm: float = 96.0) -> List[Note]:
    beat = 60.0 / bpm
    notes: List[Note] = []
    t = 2.5
    next_type = {TRACK_LEFT: NOTE_OPEN, TRACK_RIGHT: NOTE_FIST}

    def add_note(track: str, at_time: float):
        ntype = next_type[track]
        notes.append(Note(track, ntype, at_time))
        next_type[track] = NOTE_FIST if ntype == NOTE_OPEN else NOTE_OPEN

    step = 0
    while t < song_duration - 2.0:
        phase = step % 8
        if phase < 3:
            add_note(TRACK_LEFT, t);  t += beat
            add_note(TRACK_RIGHT, t); t += beat
        elif phase < 6:
            add_note(TRACK_RIGHT, t); t += beat
            add_note(TRACK_LEFT, t);  t += beat
        else:
            add_note(TRACK_LEFT, t)
            add_note(TRACK_RIGHT, t)
            t += beat * 1.5
        step += 1

    notes.sort(key=lambda n: n.beat_time)
    return notes


class HandGestureGame:

    def __init__(
        self,
        cam_source:    str  = "recamera",
        recamera_host: str  = os.environ.get("RECAMERA_HOST", "192.168.1.100"),
        recamera_port: int  = int(os.environ.get("RECAMERA_PORT", "8090")),
        camera_index:  int  = 0,
        fullscreen:    bool = False,
        music_path:    str  = "",
        engine_tier:   int  = 0,
    ):
        self.cam_source    = cam_source
        self.recamera_host = recamera_host
        self.recamera_port = recamera_port
        self.camera_index  = camera_index
        self.fullscreen    = fullscreen
        self.music_path    = music_path
        self.engine_tier   = engine_tier

        self.running       = True
        self.state         = "CALIBRATE"
        self.cmd_queue     = queue.Queue()

        self.notes: List[Note] = []
        self.score = self.combo = self.max_combo = 0
        self.perfect = self.great = self.good = self.miss = 0
        self.track_stats = {
            TRACK_LEFT:  dict(perfect=0, great=0, good=0, miss=0),
            TRACK_RIGHT: dict(perfect=0, great=0, good=0, miss=0),
        }

        self.song_start = self.countdown_start = self.pause_start = self.total_paused = 0.0
        self.feedbacks: List[FloatText] = []
        self.rings:     List[HitRing]   = []

        self.hand_thread   = None
        self.left_gesture  = self.right_gesture = HandGesture.UNKNOWN
        self.cam_connected = False
        self._prev_fid     = -1

        self._prev_left     = self._prev_right = HandGesture.UNKNOWN
        self._left_changed  = self._right_changed = False

        self._calib_phase       = "SHOW_OPEN"
        self._calib_phase_start = 0.0
        self._calib_hold_open   = 0.0
        self._calib_hold_fist   = 0.0
        self._calib_hold_needed = 1.2

        self.gfx = self.clock = None
        self.audio_ok = False
        self.song_duration = 52.0

    def _init_pygame(self):
        if "DISPLAY" not in os.environ:
            os.environ["DISPLAY"] = ":0"
        os.environ.setdefault("SDL_VIDEO_WINDOW_POS", "0,0")
        pygame.init()
        try:
            pygame.mixer.init(frequency=44100, size=-16, channels=2, buffer=1024)
            self.audio_ok = True
        except Exception:
            self.audio_ok = False

        self.gfx = RenderBackend(SCREEN_W, SCREEN_H, fullscreen=self.fullscreen)
        self.gfx.init()
        self.clock = pygame.time.Clock()

    def _init_camera(self):
        self.hand_thread = HandCaptureThread(
            source=self.cam_source, recamera_host=self.recamera_host,
            recamera_port=self.recamera_port, camera_index=self.camera_index,
            width=640, height=480, max_hands=2, engine_tier=self.engine_tier,
        )
        self.hand_thread.start()

    def _detect_song_duration(self) -> float:
        if not self.music_path or not os.path.exists(self.music_path):
            return 60.0
        try:
            out = subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "default=noprint_wrappers=1:nokey=1", self.music_path],
                stderr=subprocess.DEVNULL, timeout=3.0
            ).decode().strip()
            dur = float(out)
            if dur > 5.0:
                return dur
        except Exception:
            pass
        if self.audio_ok:
            try:
                dur = float(pygame.mixer.Sound(self.music_path).get_length())
                if dur > 5.0:
                    return dur
            except Exception:
                pass
        return 165.0

    def _load_music(self) -> bool:
        self.song_duration = min(52.0, self._detect_song_duration())
        if self.audio_ok and self.music_path and os.path.exists(self.music_path):
            try:
                pygame.mixer.music.load(self.music_path)
                return True
            except Exception:
                pass
        return False

    def run(self):
        self._init_pygame()
        self._init_camera()
        music_ok = self._load_music()
        self._go_calibrate()

        while self.running:
            self.clock.tick(FPS)
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    self.running = False
                elif event.type == pygame.KEYDOWN:
                    self._handle_key(event.key)

            while not self.cmd_queue.empty():
                try:
                    self._handle_cmd(self.cmd_queue.get_nowait())
                except queue.Empty:
                    break

            self._update_camera()
            if self.state == "CALIBRATE":   self._update_calibrate()
            elif self.state == "COUNTDOWN": self._update_countdown(music_ok)
            elif self.state == "PLAYING":   self._update_playing()

            self.gfx.clear(C_BG)
            if self.state == "CALIBRATE":   self._draw_calibrate()
            elif self.state == "COUNTDOWN": self._draw_countdown()
            elif self.state == "PLAYING":   self._draw_playing()
            elif self.state == "PAUSED":
                self._draw_playing()
                self._draw_pause_overlay()
            elif self.state == "RESULTS":   self._draw_results()

            self._draw_camera_pip()
            self._draw_gesture_hud()
            self.gfx.present()

        if self.audio_ok:
            try: pygame.mixer.music.stop()
            except Exception: pass
        if self.hand_thread: self.hand_thread.stop()
        if self.gfx: self.gfx.destroy()
        pygame.quit()

    def _handle_key(self, key):
        if key in (pygame.K_q, pygame.K_ESCAPE):
            if self.state in ("PLAYING", "PAUSED", "RESULTS"): self._go_calibrate()
            else: self.running = False
        elif key == pygame.K_p:
            if self.state == "PLAYING":
                self.state = "PAUSED"
                self.pause_start = time.time()
                if self.audio_ok: pygame.mixer.music.pause()
            elif self.state == "PAUSED":
                self.total_paused += time.time() - self.pause_start
                self.state = "PLAYING"
                if self.audio_ok: pygame.mixer.music.unpause()
        elif key in (pygame.K_SPACE, pygame.K_RETURN):
            if self.state == "RESULTS": self._go_calibrate()
            elif self.state == "CALIBRATE": self._finish_calibrate()
        elif key == pygame.K_r and self.state in ("RESULTS", "CALIBRATE"):
            self._go_calibrate()
        elif self.state == "PLAYING":
            st = time.time() - self.song_start - self.total_paused
            if key == pygame.K_a:   self._try_hit(TRACK_LEFT,  HandGesture.OPEN, st)
            elif key == pygame.K_s: self._try_hit(TRACK_LEFT,  HandGesture.FIST, st)
            elif key == pygame.K_k: self._try_hit(TRACK_RIGHT, HandGesture.OPEN, st)
            elif key == pygame.K_l: self._try_hit(TRACK_RIGHT, HandGesture.FIST, st)

    def _handle_cmd(self, cmd: str):
        c = cmd.strip().lower()
        if c in ("q", "quit", "exit"): self.running = False
        elif c == "p": self._handle_key(pygame.K_p)
        elif c in ("r", "restart"): self._go_calibrate()
        elif c == "skip": self._finish_calibrate()

    def _go_calibrate(self):
        self.state, self._calib_phase, self._calib_phase_start = "CALIBRATE", "SHOW_OPEN", time.time()
        if self.audio_ok:
            try: pygame.mixer.music.stop()
            except Exception: pass

    def _update_camera(self):
        if self.hand_thread is None:
            return
        frame, left_g, right_g, connected, fid = self.hand_thread.get_latest_data()
        self.cam_connected = connected
        self._left_changed  = (left_g  != self._prev_left  and left_g  != HandGesture.UNKNOWN)
        self._right_changed = (right_g != self._prev_right and right_g != HandGesture.UNKNOWN)
        self._prev_left, self._prev_right = left_g, right_g
        self.left_gesture, self.right_gesture = left_g, right_g
        if frame is not None and fid != self._prev_fid:
            self._prev_fid = fid
            self.gfx.update_camera_frame(frame)

    def _update_calibrate(self):
        now, phase = time.time(), self._calib_phase
        if phase == "SHOW_OPEN" and now - self._calib_phase_start > 1.5:
            self._calib_phase, self._calib_phase_start, self._calib_hold_open = "WAIT_OPEN", now, 0.0
        elif phase == "WAIT_OPEN":
            delta = (1 / FPS) if (self.left_gesture == HandGesture.OPEN and self.right_gesture == HandGesture.OPEN) else (-1.5 / FPS)
            self._calib_hold_open = max(0.0, min(self._calib_hold_open + delta, self._calib_hold_needed))
            if self._calib_hold_open >= self._calib_hold_needed:
                self._calib_phase, self._calib_phase_start = "SHOW_FIST", now
        elif phase == "SHOW_FIST" and now - self._calib_phase_start > 1.2:
            self._calib_phase, self._calib_phase_start, self._calib_hold_fist = "WAIT_FIST", now, 0.0
        elif phase == "WAIT_FIST":
            delta = (1 / FPS) if (self.left_gesture == HandGesture.FIST and self.right_gesture == HandGesture.FIST) else (-1.5 / FPS)
            self._calib_hold_fist = max(0.0, min(self._calib_hold_fist + delta, self._calib_hold_needed))
            if self._calib_hold_fist >= self._calib_hold_needed:
                self._finish_calibrate()

    def _finish_calibrate(self):
        self.notes = generate_chart(song_duration=self.song_duration, bpm=96.0)
        self.score = self.combo = self.max_combo = 0
        self.perfect = self.great = self.good = self.miss = 0
        self.track_stats = {
            TRACK_LEFT:  dict(perfect=0, great=0, good=0, miss=0),
            TRACK_RIGHT: dict(perfect=0, great=0, good=0, miss=0),
        }
        self.feedbacks, self.rings, self.total_paused = [], [], 0.0
        self.state, self.countdown_start = "COUNTDOWN", time.time()

    def _update_countdown(self, music_ok: bool):
        if time.time() - self.countdown_start >= 3.0:
            self.state, self.song_start = "PLAYING", time.time()
            if music_ok:
                try: pygame.mixer.music.play()
                except Exception: pass

    def _update_playing(self):
        if self.state == "PAUSED":
            return
        song_time = time.time() - self.song_start - self.total_paused

        for note in self.notes:
            if not note.judged and song_time > note.beat_time + GOOD_WIN:
                self._judge(note, "MISS")

        if self._left_changed:
            self._try_hit(TRACK_LEFT, self.left_gesture, song_time)
        elif self.left_gesture != HandGesture.UNKNOWN:
            self._try_hit(TRACK_LEFT, self.left_gesture, song_time, max_win=PERFECT_WIN)

        if self._right_changed:
            self._try_hit(TRACK_RIGHT, self.right_gesture, song_time)
        elif self.right_gesture != HandGesture.UNKNOWN:
            self._try_hit(TRACK_RIGHT, self.right_gesture, song_time, max_win=PERFECT_WIN)

        if (all(n.judged for n in self.notes) if self.notes else True) and song_time >= self.song_duration - 0.2:
            self.state = "RESULTS"
            if self.audio_ok:
                try: pygame.mixer.music.fadeout(400)
                except Exception: pass

    def _try_hit(self, track: str, gesture: HandGesture, song_time: float, max_win: float = GOOD_WIN):
        for note in self.notes:
            if note.judged or note.track != track:
                continue
            diff = song_time - note.beat_time
            if diff < -max_win: break
            if diff > max_win:  continue
            matched = (note.note_type == NOTE_OPEN and gesture == HandGesture.OPEN) or \
                      (note.note_type == NOTE_FIST and gesture == HandGesture.FIST)
            if matched:
                abs_diff = abs(diff)
                res = "PERFECT" if abs_diff <= PERFECT_WIN else "GREAT" if abs_diff <= GREAT_WIN else "GOOD"
                self._judge(note, res)
                break

    def _judge(self, note: Note, result: str):
        note.judged, note.result = True, result
        ty, color = TRACK_Y[note.track], NOTE_COLOR[note.note_type]
        if result == "PERFECT":
            self.score += 300; self.combo += 1; self.perfect += 1; self.track_stats[note.track]["perfect"] += 1; fc = C_GOLD
        elif result == "GREAT":
            self.score += 200; self.combo += 1; self.great += 1; self.track_stats[note.track]["great"] += 1; fc = C_GREEN
        elif result == "GOOD":
            self.score += 100; self.combo += 1; self.good += 1; self.track_stats[note.track]["good"] += 1; fc = C_CYAN
        else:
            self.combo = 0; self.miss += 1; self.track_stats[note.track]["miss"] += 1; fc = C_GRAY
        self.max_combo = max(self.max_combo, self.combo)
        self.feedbacks.append(FloatText(result, fc, HIT_X, ty - 48))
        if result != "MISS":
            self.rings.append(HitRing(HIT_X, ty, color))

    @staticmethod
    def _build_note_open_surf():
        s = pygame.Surface((56, 56), pygame.SRCALPHA)
        pts = [(28 + 24 * math.cos(math.radians(60 * i - 30)), 28 + 24 * math.sin(math.radians(60 * i - 30))) for i in range(6)]
        pygame.draw.polygon(s, C_CYAN, pts)
        pygame.draw.polygon(s, C_WHITE, pts, 2)
        draw_palm_icon(s, 28, 28, 20, C_BG)
        return s

    @staticmethod
    def _build_note_fist_surf():
        s = pygame.Surface((52, 52), pygame.SRCALPHA)
        pygame.draw.rect(s, C_RED, (4, 4, 44, 44), border_radius=6)
        pygame.draw.rect(s, C_WHITE, (4, 4, 44, 44), 2, border_radius=6)
        draw_fist_icon(s, 26, 26, 20, C_WHITE)
        return s

    @staticmethod
    def _build_icon_surf(kind: str, size: int, color: tuple):
        dim = size + 16
        s = pygame.Surface((dim, dim), pygame.SRCALPHA)
        if kind == "OPEN":   draw_palm_icon(s, dim // 2, dim // 2, size, color)
        elif kind == "FIST": draw_fist_icon(s, dim // 2, dim // 2, size, color)
        else: pygame.draw.circle(s, color, (dim // 2, dim // 2), max(4, size // 3), 2)
        return s

    @staticmethod
    def _build_hit_circle_surf(edge_col: tuple):
        s = pygame.Surface((68, 68), pygame.SRCALPHA)
        pygame.draw.circle(s, C_DARK, (34, 34), 30)
        pygame.draw.circle(s, edge_col, (34, 34), 30, 3)
        pygame.draw.circle(s, C_WHITE, (34, 34), 22, 1)
        return s

    def _draw_camera_pip(self):
        pw, ph = 220, 165
        px, py = SCREEN_W - pw - 10, SCREEN_H - ph - 14
        self.gfx.fill_rect((px - 2, py - 2, pw + 4, ph + 4), C_DARK)
        if not self.gfx.draw_camera_frame(px, py, pw, ph):
            self.gfx.fill_rect((px, py, pw, ph), (18, 22, 38))
            self.gfx.draw_text("等待攝影機串流...", 14, False, C_GRAY, (px + pw // 2, py + ph // 2), center=True)
        bcol = C_GREEN if self.cam_connected else C_ORANGE
        self.gfx.draw_rect((px - 2, py - 2, pw + 4, ph + 4), bcol, width=2)
        src = self.hand_thread.source.upper() if self.hand_thread else "OFF"
        self.gfx.draw_text(f"CAM ({src}) | {'GPU' if self.gfx.is_gpu else 'CPU'}", 12, False, bcol, (px, py - 16))

    def _draw_gesture_hud(self):
        def draw_badge(x: int, y: int, prefix: str, g: HandGesture, align_right: bool = False):
            txt, col, ik = (
                (f"{prefix}: OPEN 張開", C_CYAN, "OPEN") if g == HandGesture.OPEN else
                (f"{prefix}: FIST 握拳", C_RED, "FIST") if g == HandGesture.FIST else
                (f"{prefix}: 等待偵測", C_GRAY, "WAIT")
            )
            _, tw, th = self.gfx.get_text_item(txt, 17, True, col)
            bw, bh = tw + 44, 32
            bx = (x - bw) if align_right else x
            self.gfx.fill_rect((bx, y, bw, bh), C_DARK)
            self.gfx.draw_rect((bx, y, bw, bh), col, width=1)
            self.gfx.draw_sprite(f"hud_{ik}_{col}", lambda: self._build_icon_surf(ik, 18, col if ik != "WAIT" else C_DIM), bx + 18, y + bh // 2)
            self.gfx.draw_text(txt, 17, True, col, (bx + 34, y + (bh - th) // 2))
        draw_badge(12, 10, "L 左手", self.left_gesture, False)
        draw_badge(SCREEN_W - 12, 10, "R 右手", self.right_gesture, True)

    def _draw_calibrate(self):
        cx, phase = SCREEN_W // 2, self._calib_phase
        self.gfx.draw_text("雙手校準：請伸出兩隻手", 30, True, C_GOLD, (cx, 72), center=True)
        self.gfx.draw_line((60, 102), (SCREEN_W - 60, 102), C_CYAN)
        self.gfx.draw_text("Hand Gesture Rhythm Game  |  Left & Right Split Track", 12, False, C_GRAY, (cx, 118), center=True)
        if phase in ("SHOW_OPEN", "WAIT_OPEN"):
            prog = self._calib_hold_open / self._calib_hold_needed if phase == "WAIT_OPEN" else 0.0
            detail = f"左手: {'[OK]' if self.left_gesture == HandGesture.OPEN else '[請張開]'}    右手: {'[OK]' if self.right_gesture == HandGesture.OPEN else '[請張開]'}" if phase == "WAIT_OPEN" else "請把兩隻手伸到鏡頭前，手心朝前張開"
            self._draw_calib_step("步驟 1 / 2", detail, "OPEN  張開雙手", C_CYAN, "OPEN", prog)
        else:
            prog = self._calib_hold_fist / self._calib_hold_needed if phase == "WAIT_FIST" else 0.0
            detail = f"左手: {'[OK]' if self.left_gesture == HandGesture.FIST else '[請握拳]'}    右手: {'[OK]' if self.right_gesture == HandGesture.FIST else '[請握拳]'}" if phase == "WAIT_FIST" else "很好！現在請兩隻手同時握拳"
            self._draw_calib_step("步驟 2 / 2", detail, "FIST  雙手握拳", C_RED, "FIST", prog)
        self.gfx.draw_line((30, 445), (540, 445), C_DIM)
        self.gfx.draw_text("[Space] 跳過校準直接開始   |   [Q] 離開", 14, False, C_GRAY, (35, SCREEN_H - 36))

    def _draw_calib_step(self, step, desc, big_label, color, icon_kind, progress):
        cx = SCREEN_W // 2
        self.gfx.draw_text(step, 14, False, C_GRAY, (cx, 148), center=True)
        self.gfx.draw_text(desc, 17, True, C_WHITE, (cx, 184), center=True)
        sz = 56 if icon_kind == "OPEN" else 52
        self.gfx.draw_sprite(f"cal_{icon_kind}", lambda: self._build_icon_surf(icon_kind, sz, color), cx - 190, 260)
        self.gfx.draw_sprite(f"cal_{icon_kind}", lambda: self._build_icon_surf(icon_kind, sz, color), cx + 190, 260)
        self.gfx.draw_text(big_label, 30, True, color, (cx, 260), center=True)
        bx, by, bw, bh = 180, 330, 440, 18
        self.gfx.fill_rect((bx, by, bw, bh), (28, 32, 48))
        if progress > 0: self.gfx.fill_rect((bx, by, int(bw * min(progress, 1.0)), bh), color)
        self.gfx.draw_rect((bx, by, bw, bh), (65, 75, 95), width=1)
        self.gfx.draw_text(f"保持姿勢進度: {int(progress * 100)}%", 12, False, color if progress > 0 else C_GRAY, (cx, by + bh + 14), center=True)

    def _draw_countdown(self):
        cx, cy = SCREEN_W // 2, SCREEN_H // 2
        remaining = max(0, math.ceil(3.0 - (time.time() - self.countdown_start)))
        self._draw_tracks_bg()
        self.gfx.draw_text("準備開始！", 22, True, C_GOLD, (cx, cy - 10), center=True)
        self.gfx.draw_text(str(remaining) if remaining > 0 else "GO!", 48, True, C_CYAN if remaining > 0 else C_GREEN, (cx, cy + 45), center=True)

    def _draw_playing(self):
        st = (self.pause_start if self.state == "PAUSED" else time.time()) - self.song_start - self.total_paused
        self._draw_tracks_bg()
        self._draw_notes(st)
        self.feedbacks = [f for f in self.feedbacks if f.draw(self.gfx)]
        self.rings     = [r for r in self.rings     if r.draw(self.gfx)]
        self._draw_score_hud()
        self._draw_progress_bar(st)

    def _draw_tracks_bg(self):
        half = 34
        for track, ty in TRACK_Y.items():
            bg_col, edge_col = TRACK_COLOR[track], TRACK_EDGE[track]
            self.gfx.fill_rect((0, ty - half, SCREEN_W, half * 2), bg_col)
            self.gfx.draw_line((0, ty - half), (SCREEN_W, ty - half), edge_col)
            self.gfx.draw_line((0, ty + half), (SCREEN_W, ty + half), edge_col)
            self.gfx.draw_text(TRACK_LABEL[track], 14, False, edge_col, (HIT_X + 46, ty - half + 5))
            self.gfx.draw_sprite(f"hit_circle_{track}", lambda ec=edge_col: self._build_hit_circle_surf(ec), HIT_X, ty)
            g = self.left_gesture if track == TRACK_LEFT else self.right_gesture
            if g == HandGesture.OPEN:   self.gfx.draw_sprite("hit_open", lambda: self._build_icon_surf("OPEN", 24, C_CYAN), HIT_X, ty)
            elif g == HandGesture.FIST: self.gfx.draw_sprite("hit_fist", lambda: self._build_icon_surf("FIST", 22, C_RED), HIT_X, ty)
            else: self.gfx.draw_text("?", 17, True, C_GRAY, (HIT_X, ty), center=True)

    def _draw_notes(self, song_time: float):
        for note in self.notes:
            if note.judged: continue
            x = note.x_at(song_time)
            if x > SCREEN_W + 30 or x < HIT_X - 50: continue
            ty = TRACK_Y[note.track]
            if note.note_type == NOTE_OPEN: self.gfx.draw_sprite("note_open", self._build_note_open_surf, x, ty)
            else: self.gfx.draw_sprite("note_fist", self._build_note_fist_surf, x, ty)

    def _draw_score_hud(self):
        self.gfx.draw_text(f"Score: {self.score:,}", 22, True, C_GOLD, (SCREEN_W // 2, 24), center=True)
        combo_col = C_GOLD if self.combo >= 15 else C_GREEN if self.combo >= 5 else C_WHITE
        self.gfx.draw_text(f"Combo: {self.combo}", 17, True, combo_col, (SCREEN_W // 2, 52), center=True)

    def _draw_progress_bar(self, song_time: float = 0.0):
        prog = max(0.0, min(1.0, song_time / max(1.0, self.song_duration)))
        px, py, pw, ph = 10, SCREEN_H - 10, SCREEN_W - 20, 6
        self.gfx.fill_rect((px, py, pw, ph), (28, 32, 48))
        if prog > 0: self.gfx.fill_rect((px, py, int(pw * prog), ph), C_CYAN)

    def _draw_pause_overlay(self):
        self.gfx.fill_rect((0, 0, SCREEN_W, SCREEN_H), (0, 0, 0), alpha=165)
        cx, cy = SCREEN_W // 2, SCREEN_H // 2
        self.gfx.draw_text("||  PAUSED  暫停中", 30, True, C_GOLD, (cx, cy - 20), center=True)
        self.gfx.draw_text("按 [P] 繼續遊戲", 17, True, C_WHITE, (cx, cy + 30), center=True)

    def _draw_results(self):
        cx = SCREEN_W // 2
        self.gfx.draw_text("遊戲結算 RESULTS", 30, True, C_GOLD, (cx, 62), center=True)
        total = max(1, self.perfect + self.great + self.good + self.miss)
        acc   = (self.perfect * 300 + self.great * 200 + self.good * 100) / (total * 300) * 100
        rank  = "S" if acc >= 95 else "A" if acc >= 85 else "B" if acc >= 70 else "C" if acc >= 55 else "D"
        self.gfx.draw_text(rank, 64, True, C_GOLD, (110, 210), center=True)
```

