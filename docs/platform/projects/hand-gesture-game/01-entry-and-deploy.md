# 模組 1：主程式入口、FIFO 管道與安全部署腳本

本頁包含遊戲入口 `main.py`、Raspberry Pi 5 顯示與音訊環境啟動腳本 `run_handgame.sh`，以及改寫為讀取環境變數（零硬編碼 IP／帳號密碼）的安全版部署工具 `deploy_to_edge.py`。

> 🔒 **去敏處理說明**：所有網路位置與 SSH 認證資訊已全數移除，改由 `RECAMERA_HOST`、`EDGE_DEPLOY_HOST`、`EDGE_DEPLOY_USER`、`EDGE_DEPLOY_PASS` 等環境變數或 CLI 參數傳入，且預設支援 SSH Key 免密碼驗證。

---

## 1. 遊戲啟動入口（`main.py`）

負責解析 CLI 參數（攝影機來源、手勢引擎層級、音樂路徑）、啟動獨立遊戲執行緒，並在 Linux 環境建立 `/tmp/handgame_cmd.pipe` 命名管道，讓工程師可從 SSH 遠端發送 `skip`、`p`（暫停）、`r`（重開）等控制指令。

```python
"""
Hand Gesture Rhythm Game — 啟動入口 (Edge MEMS Optical Display + Network Camera)
=================================================================================
預設透過 RECAMERA_HOST 環境變數或 --host 參數連接網路串流攝影機，
若指定 --source webcam 且未偵測到 USB 鏡頭時，會自動回退至網路串流來源。
"""

import os
import sys
import time
import argparse
import threading

os.environ.setdefault("GLOG_minloglevel", "2")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

DEFAULT_CAMERA_HOST = os.environ.get("RECAMERA_HOST", "192.168.1.100")
DEFAULT_CAMERA_PORT = int(os.environ.get("RECAMERA_PORT", "8090"))


def main():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    if current_dir not in sys.path:
        sys.path.insert(0, current_dir)

    parser = argparse.ArgumentParser(description="Hand Gesture Rhythm Game (Edge MEMS Demo)")
    parser.add_argument("--source", choices=["recamera", "webcam", "none"], default="recamera",
                        help="攝影機來源 (預設: recamera)")
    parser.add_argument("--host", default=DEFAULT_CAMERA_HOST,
                        help="串流攝影機 Host / IP (可用 RECAMERA_HOST 設定)")
    parser.add_argument("--port", type=int, default=DEFAULT_CAMERA_PORT,
                        help="WebSocket port (預設 8090)")
    parser.add_argument("--index", type=int, default=0,
                        help="USB 攝影機 index (預設 0)")
    parser.add_argument("--music", default="",
                        help="背景音樂路徑 (.mp3 / .ogg / .wav)")
    parser.add_argument("--fullscreen", action="store_true",
                        help="全螢幕模式")
    parser.add_argument("--engine", type=int, default=0,
                        choices=[0, 1, 2, 3, 4],
                        help=("手勢引擎: 0=自動最佳 (優先 Hailo-10H NPU -> CPU) | "
                              "4=強制 Hailo-10H NPU | "
                              "1=GestureRecognizer(CPU) | "
                              "2=Hands Lite(CPU) | "
                              "3=OpenCV凸包(零模型)"))
    args = parser.parse_args()

    music_path = args.music
    if not music_path:
        music_dir = os.path.join(current_dir, "assets", "music")
        if os.path.isdir(music_dir):
            for fn in sorted(os.listdir(music_dir)):
                if fn.lower().endswith((".mp3", ".ogg", ".wav")):
                    music_path = os.path.join(music_dir, fn)
                    break

    engine_names = {
        0: "自動最佳 (Hailo-10H NPU -> Tier-1 GestureRecognizer -> Tier-3 OpenCV)",
        1: "Tier-1 GestureRecognizer (CPU)",
        2: "Tier-2 Hands Lite (CPU)",
        3: "Tier-3 OpenCV 凸包 (零模型)",
        4: "Hailo-10H NPU (hand_detector + hand_landmarks HEF)",
    }

    print("=" * 60)
    print("  Hand Gesture Rhythm Game (L/R Split) | Edge MEMS Demo")
    print("=" * 60)
    print(f"  攝影機模式: {args.source.upper()}")
    if args.source == "recamera":
        print(f"  Stream Endpoint: ws://{args.host}:{args.port}")
    elif args.source == "webcam":
        print(f"  USB Webcam index: {args.index} (若無鏡頭自動切換網路串流)")
    print(f"  音樂: {os.path.basename(music_path) if music_path else '(無)'}")
    print(f"  全螢幕: {args.fullscreen}")
    print(f"  手勢引擎: {engine_names[args.engine]}")
    print("-" * 60)
    print("操作說明:")
    print("  上軌 = 左手 (OPEN 張開 / FIST 握拳)")
    print("  下軌 = 右手 (OPEN 張開 / FIST 握拳)")
    print("  鍵盤測試: [A]/[S]=左手開/拳  [K]/[L]=右手開/拳")
    print("  [Space] 跳過校準/再玩  [P] 暫停  [Q] 離開")
    print("=" * 60)

    from game import HandGestureGame

    app = HandGestureGame(
        cam_source    = args.source,
        recamera_host = args.host,
        recamera_port = args.port,
        camera_index  = args.index,
        fullscreen    = args.fullscreen,
        music_path    = music_path,
        engine_tier   = args.engine,
    )

    game_thread = threading.Thread(target=app.run, name="HandGestureGameThread", daemon=True)
    game_thread.start()
    print("[系統] 遊戲執行緒已啟動！")

    def fifo_listener():
        fifo_path = "/tmp/handgame_cmd.pipe"
        try:
            if os.path.exists(fifo_path):
                os.remove(fifo_path)
            os.mkfifo(fifo_path)
        except Exception:
            return
        while app.running:
            try:
                with open(fifo_path, "r") as f:
                    for line in f:
                        c = line.strip()
                        if c:
                            print(f"[管道指令] {c}")
                            if c.lower() in ["exit", "quit"]:
                                app.running = False
                                return
                            app.cmd_queue.put(c)
            except Exception:
                time.sleep(0.3)
        try:
            os.remove(fifo_path)
        except Exception:
            pass

    if sys.platform != "win32":
        t_fifo = threading.Thread(target=fifo_listener, name="FifoListener", daemon=True)
        t_fifo.start()
        print("[管道] /tmp/handgame_cmd.pipe 就緒 (echo skip > /tmp/handgame_cmd.pipe)")

    print("終端機就緒 (輸入 skip/p/r/q 控制遊戲)：")
    stdin_ok = sys.stdin is not None
    try:
        while game_thread.is_alive() and app.running:
            if stdin_ok:
                if sys.platform != "win32":
                    import select
                    r, _, _ = select.select([sys.stdin], [], [], 0.3)
                    if not r:
                        continue
                    line = sys.stdin.readline()
                else:
                    line = sys.stdin.readline()

                if line == "":
                    stdin_ok = False
                    time.sleep(0.5)
                    continue

                cmd = line.strip()
                if cmd:
                    print(f"[終端指令] {cmd}")
                    if cmd.lower() in ["exit", "quit"]:
                        app.running = False
                        break
                    app.cmd_queue.put(cmd)
            else:
                time.sleep(0.5)
    except (KeyboardInterrupt, SystemExit):
        print("\n[系統] 收到退出信號...")
        app.running = False

    if game_thread.is_alive():
        game_thread.join(timeout=3.0)
    print("[系統] 遊戲已關閉。")


if __name__ == "__main__":
    main()
```

---

## 2. 邊緣端顯示與啟動腳本（`run_handgame.sh`）

確保在透過 SSH 遠端啟動時，仍可正確綁定 Wayland/XWayland 顯示（`DSI-1` 光機輸出）、PulseAudio 音效伺服器與單一 NPU 獨佔實例。

```bash
#!/bin/bash
# ==============================================================================
# Edge MEMS Optical Projection 雙手手勢節奏遊戲啟動腳本 (Raspberry Pi 5)
# ==============================================================================

# 透過環境變數注入攝影機位址，預設使用通用本地區段佔位
RECAMERA_IP="${RECAMERA_IP:-192.168.1.100}"

EXTRA_ARGS=()
for arg in "$@"; do
    case "$arg" in
        --uart|--usb) RECAMERA_IP="${RECAMERA_USB_IP:-192.168.42.1}" ;;
        --wifi)       RECAMERA_IP="${RECAMERA_WIFI_IP:-192.168.1.100}" ;;
        *)            EXTRA_ARGS+=("$arg") ;;
    esac
done

export XDG_RUNTIME_DIR="/run/user/$(id -u)"
if [ -z "$WAYLAND_DISPLAY" ]; then
    WAYLAND_DISPLAY=$(basename $(ls $XDG_RUNTIME_DIR/wayland-* 2>/dev/null | grep -v '\.lock$' | head -n1))
    export WAYLAND_DISPLAY
fi
export DISPLAY=":0"
export SDL_VIDEODRIVER="x11"
export SDL_VIDEO_WINDOW_POS="0,0"
export PULSE_SERVER="unix:$XDG_RUNTIME_DIR/pulse/native"
export PYTHONUNBUFFERED="1"
export GLOG_minloglevel="2"
export TF_CPP_MIN_LOG_LEVEL="2"

if command -v wlr-randr &> /dev/null; then
    wlr-randr --output DSI-1 --on 2>/dev/null || true
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 確保只保留單一執行實例，避免重複開啟佔用 Hailo-10H NPU
pkill -f "main.py --source" 2>/dev/null || true
sleep 0.4

exec python3 -u main.py --source recamera --host "$RECAMERA_IP" --port 8090 "${EXTRA_ARGS[@]}"
```

---

## 3. 環境變數化部署與遠端驗證腳本（`deploy_to_edge.py`）

支援一鍵 SFTP 同步程式碼與 `.hef` 模型至邊緣裝置，並於上傳完成後自動在目標端執行 `py_compile` 與模組匯入自我檢查；**所有帳密與 IP 皆改採環境變數或 SSH Key 驗證**。

```python
"""
deploy_to_edge.py — 安全版一鍵部署與遠端驗證腳本
用法:
  export EDGE_DEPLOY_HOST="192.168.1.200"
  export EDGE_DEPLOY_USER="edge-user"
  python deploy_to_edge.py           # 同步核心程式與 .hef 模型
  python deploy_to_edge.py --full    # 一併部署字型、範例音訊與備援 .task 模型
"""

import argparse
import os
import sys
import time
import warnings

warnings.filterwarnings("ignore")
import paramiko

HOST   = os.environ.get("EDGE_DEPLOY_HOST", "")
USER   = os.environ.get("EDGE_DEPLOY_USER", "")
PASSWD = os.environ.get("EDGE_DEPLOY_PASS") or None
REMOTE = os.environ.get("EDGE_DEPLOY_DIR", "/opt/HandGestureGame")
LOCAL  = os.path.dirname(os.path.abspath(__file__))

CORE_FILES = [
    "hailo_backend.py",
    "hand_detector.py",
    "game.py",
    "main.py",
    "recamera_receiver.py",
    "run_handgame.sh",
    "models/hand_detector_h10.hef",
    "models/hand_landmarks_h10.hef",
]

FULL_EXTRA_FILES = [
    "models/gesture_recognizer.task",
    "assets/fonts/wqy-microhei.ttc",
    "assets/music/bgm_track.mp3",
]


def sftp_mkdir_p(sftp, remote_path: str):
    parts = remote_path.replace("\\", "/").split("/")
    current = ""
    for p in parts:
        if not p:
            current = "/"
            continue
        current = current.rstrip("/") + "/" + p
        try:
            sftp.stat(current)
        except FileNotFoundError:
            sftp.mkdir(current)


def run_remote(ssh, cmd: str) -> int:
    chan = ssh.get_transport().open_session()
    chan.exec_command(cmd)
    while not chan.exit_status_ready():
        if chan.recv_ready():
            sys.stdout.write(chan.recv(4096).decode(errors="replace"))
            sys.stdout.flush()
        time.sleep(0.1)
    sys.stdout.write(chan.recv(4096).decode(errors="replace"))
    sys.stdout.flush()
    return chan.recv_exit_status()


def main():
    parser = argparse.ArgumentParser(description="部署 HandGestureGame 至邊緣裝置")
    parser.add_argument("--full", action="store_true", help="一併上傳字型、音樂與備援 .task 模型")
    args = parser.parse_args()

    if not HOST or not USER:
        raise SystemExit("請先設定環境變數 EDGE_DEPLOY_HOST 與 EDGE_DEPLOY_USER")

    files = list(CORE_FILES) + (FULL_EXTRA_FILES if args.full else [])

    ssh = paramiko.SSHClient()
    ssh.load_system_host_keys()
    ssh.set_missing_host_key_policy(paramiko.RejectPolicy())
    ssh.connect(HOST, username=USER, password=PASSWD, timeout=10)
    sftp = ssh.open_sftp()

    for sub in ("", "/models", "/assets/fonts", "/assets/music"):
        sftp_mkdir_p(sftp, REMOTE + sub)

    for fn in files:
        lp = os.path.join(LOCAL, fn)
        if not os.path.exists(lp):
            print(f"  [SKIP] 找不到本地檔案: {fn}")
            continue
        rp = f"{REMOTE}/{fn}"
        sz = os.path.getsize(lp) // 1024
        print(f"  ↑ {fn} ({sz} KB)")
        if fn.endswith(".sh"):
            with open(lp, "r", encoding="utf-8") as f:
                data = f.read().replace("\r\n", "\n")
            with sftp.open(rp, "w") as rf:
                rf.write(data)
        else:
            sftp.put(lp, rp)

    sftp.close()
    run_remote(ssh, f"chmod +x {REMOTE}/*.sh")

    print("\n=== 遠端語法與模組匯入驗證 ===")
    rc = run_remote(
        ssh,
        f"cd {REMOTE} && python3 -m py_compile hailo_backend.py hand_detector.py game.py main.py recamera_receiver.py && "
        f"python3 -c 'from hailo_backend import HailoHandEngine; from hand_detector import HandCaptureThread, HandGesture; "
        f"from recamera_receiver import ReCameraReceiver; print(\"ALL IMPORTS OK\")'"
    )
    print(f"Exit code: {rc}")
    ssh.close()


if __name__ == "__main__":
    main()
```

