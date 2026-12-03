# AI 實戰講義｜精選實戰專案總覽

本專區彙整 **AI 實戰講義** 四大代表專案，涵蓋從零入門、AI 韌體除錯到 Edge AI 硬體加速與強化學習實作。

---

## Project 1｜AI 新手大禮包（完整系列）

- **定位**：從通用 AI 工作流、AI Coding IDE 三種開發模式、三大 Edge AI 開發板（Infineon PSOC / Nuvoton / OpenMV AE3 雙 NPU）一路延伸至 50 組工程實戰提示詞。

👉 **[進入 Project 1 AI 新手大禮包 →](/platform/edge-ai/01-ai-starter-pack/)**

---

## Project 2｜AI 韌體工程自動化與 Wi-Fi Driver 除錯工作流

- **定位**：將 AI Agent（ChatGPT + Codex + `AGENTS.md`）實際整合進嵌入式 C 語言除錯、遠端 `SSH + tmux` 交叉編譯、自動化測試與 SHA-256 燒錄檔交付流水線。
- **獨立分章架構**（點選進入左側專屬章節目錄）：
  1. [總覽：目標、架構與課表 (01–03)](/courses/firmware-ai-workflow/)
  2. [DEMO 1–2：ChatGPT、Codex 與 AGENTS.md](/courses/firmware-ai-workflow/01-chatgpt-codex)
  3. [DEMO 3–4：Wi-Fi Driver Debug 與測試（含 C 沙盒實作）](/courses/firmware-ai-workflow/02-wifi-debug-test)
  4. [DEMO 5–7：遠端 SSH、編譯與交付](/courses/firmware-ai-workflow/03-remote-build)
  5. [DEMO 8 & 進階：Git、成熟度與履歷](/courses/firmware-ai-workflow/04-git-maturity-career)
  6. [課前準備、訊息與教學策略](/courses/firmware-ai-workflow/05-prep-and-strategy)

👉 **[進入 Project 2 完整系統總覽 →](/courses/firmware-ai-workflow/)**

---

## Project 3｜Edge AI 雙手體感節奏遊戲（HandGestureGame）

- **定位**：針對 **MEMS 雷射投影光機 (`DSI-1: 800×600`)**、**Raspberry Pi 5（Hailo-10H NPU + VideoCore VII GPU）** 與 **網路攝影機 WebSocket 串流** 設計的低延遲體感節奏系統。
- **獨立分章架構**（所有程式碼已過濾內部 IP、帳號密碼與私人路徑）：
  1. **[總覽：系統架構與技術原理](/platform/projects/hand-gesture-game/)** — 端到端資料流、抗卡頓雙執行緒解碼、`192×192 → 224×224` NPU Affine 反投影、四層自動降級與 GPU 紋理快取
  2. **[模組 1：主程式入口與安全部署腳本](/platform/projects/hand-gesture-game/01-entry-and-deploy)** — `main.py`、`/tmp/handgame_cmd.pipe` 控制與環境變數化 SFTP 部署
  3. **[模組 2：抗卡頓 WebSocket 串流接收器](/platform/projects/hand-gesture-game/02-recamera-streaming)** — `recamera_receiver.py`（`TCP_NODELAY` + Drop-Oldest + 1.8s 看門狗）
  4. **[模組 3：Hailo-10H NPU 與四層手勢引擎](/platform/projects/hand-gesture-game/03-hailo-npu-and-detector)** — `hailo_backend.py`、`hand_detector.py`
  5. **[模組 4：VideoCore VII GPU 遊戲引擎](/platform/projects/hand-gesture-game/04-gpu-game-engine)** — `game.py`（OpenGL ES 2.0 紋理快取與雙軌判定狀態機）

👉 **[進入 Project 3 架構與原理總覽 →](/platform/projects/hand-gesture-game/)**

---

## Project 4｜A3C 多智能體高速公路強化學習模擬

- **定位**：於 `highway-env`（`roundabout-v0` 圓環交通環境）中建構 TensorFlow **Actor-Critic + 多執行緒非同步 Worker** 強化學習模擬器，完整收錄訓練模擬 GIF、獎勵收斂圖與推論驗證程式（整合自 `catdogbird3/A3C_Multi-Agent_Highway_Simulation`）。
- **內容一覽**：雙頭 `ActorCritic` 神經網路設計、4 Worker 非同步軌跡採樣與權重測試腳本。

👉 **[進入 Project 4 A3C 模擬與程式碼解析 →](/platform/projects/a3c-highway-rl/)**

---

## 已整合且去重之互動實驗室總表（GitHub Projects）

為避免內容重複，其餘 GitHub 獨立互動實驗室已直接對應嵌入所屬技術筆記（可於頁面內即時操作，亦保留獨立開啟連結）：

| GitHub 專案 | 整合去重對應頁面 |
| :--- | :--- |
| `ble-packet-explorer` | 已內嵌於 [DAY4｜藍牙 BLE 封包結構](/platform/firmware-notes/05-ble-and-ant/01-ble-intro-day1-4/ble-day4-packet) |
| `Direction-of-Arrival` | 已內嵌於 [機器是怎麼「聽聲辨位」的？](/platform/edge-ai/02-audio-seld/sound-localization-intro) |
| `Race_Condition` | 已內嵌於 [EX8.2 競態條件視覺化與 Mutex 解法](/platform/firmware-notes/02-c-rtos-concurrency/race-condition-mutex) |
| `Thread-Synchronization-Interactive-Lab` | 已內嵌於 [Thread Synchronization（執行緒同步）](/platform/firmware-notes/02-c-rtos-concurrency/thread-synchronization) |
| `Ring-Buffer-Teaching` | 已內嵌於 [嵌入式通訊協議完整入門指南](/platform/firmware-notes/02-c-rtos-concurrency/comm-interfaces-ringbuffer) |
| `MQTT_COURSE` | 已內嵌於 [nRF54L15 MQTT 實作教學](/platform/firmware-notes/03-zephyr-sdk/nrf54l15-mqtt) |
| `line-translator-bot` | 收錄於 [LINE Bot 多語系即時翻譯機器人](/platform/dev-tools/04-automation-cases/case-line-translator-bot) |
| `Preposition_memory_trainer` | 內嵌於 [TOEIC 介係詞互動記憶訓練器](/platform/dev-tools/04-automation-cases/case-preposition-trainer) |
| `studious-octo-giggle` | 已完整整合至 [個人技術作品集（Portfolio）](/platform/portfolio) |
| `Technical-Notes-Sharing` | `Conda` 與 `Gmail 記帳` 已收錄於對應開發環境專區（已去重不重複建立） |

