# 精選實戰專案（Engineering Projects）

本專區採用 **「第一頁講系統架構與技術原理 → 後續分頁拆解實作／去敏程式碼」** 的結構，完整收錄可對外展示的雙大工程代表作。

---

## Project 1｜AI 韌體工程自動化與 Wi-Fi Driver 除錯工作流

- **定位**：將 AI Agent（ChatGPT + Codex + `AGENTS.md`）實際整合進嵌入式 C 語言除錯、遠端 `SSH + tmux` 交叉編譯、自動化測試與 SHA-256 燒錄檔交付流水線。
- **獨立分章架構**（點選進入左側專屬章節目錄）：
  1. [總覽：目標、架構與課表 (01–03)](/courses/firmware-ai-workflow/)
  2. [DEMO 1–2：ChatGPT、Codex 與 AGENTS.md](/courses/firmware-ai-workflow/01-chatgpt-codex)
  3. [DEMO 3–4：Wi-Fi Driver Debug 與測試（含 C 沙盒實作）](/courses/firmware-ai-workflow/02-wifi-debug-test)
  4. [DEMO 5–7：遠端 SSH、編譯與交付](/courses/firmware-ai-workflow/03-remote-build)
  5. [DEMO 8 & 進階：Git、成熟度與履歷](/courses/firmware-ai-workflow/04-git-maturity-career)
  6. [課前準備、訊息與教學策略](/courses/firmware-ai-workflow/05-prep-and-strategy)

👉 **[進入 Project 1 完整系統總覽 →](/courses/firmware-ai-workflow/)**

---

## Project 2｜Edge AI 雙手體感節奏遊戲（HandGestureGame）

- **定位**：針對 **MEMS 雷射投影光機 (`DSI-1: 800×600`)**、**Raspberry Pi 5（Hailo-10H NPU + VideoCore VII GPU）** 與 **網路攝影機 WebSocket 串流** 設計的低延遲體感節奏系統。
- **獨立分章架構**（所有程式碼已過濾內部 IP、帳號密碼與私人路徑）：
  1. **[總覽：系統架構與技術原理](/platform/projects/hand-gesture-game/)** — 端到端資料流、抗卡頓雙執行緒解碼、`192×192 → 224×224` NPU Affine 反投影、四層自動降級與 GPU 紋理快取
  2. **[模組 1：主程式入口與安全部署腳本](/platform/projects/hand-gesture-game/01-entry-and-deploy)** — `main.py`、`/tmp/handgame_cmd.pipe` 控制與環境變數化 SFTP 部署
  3. **[模組 2：抗卡頓 WebSocket 串流接收器](/platform/projects/hand-gesture-game/02-recamera-streaming)** — `recamera_receiver.py`（`TCP_NODELAY` + Drop-Oldest + 1.8s 看門狗）
  4. **[模組 3：Hailo-10H NPU 與四層手勢引擎](/platform/projects/hand-gesture-game/03-hailo-npu-and-detector)** — `hailo_backend.py`、`hand_detector.py`
  5. **[模組 4：VideoCore VII GPU 遊戲引擎](/platform/projects/hand-gesture-game/04-gpu-game-engine)** — `game.py`（OpenGL ES 2.0 紋理快取與雙軌判定狀態機）

👉 **[進入 Project 2 架構與原理總覽 →](/platform/projects/hand-gesture-game/)**

