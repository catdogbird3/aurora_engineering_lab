# Edge AI 雙手體感節奏遊戲（HandGestureGame）

::: info 專題定位與公開去敏聲明
本專案是一套針對 **MEMS 雷射投影光機（`DSI-1: 800×600 @ 60Hz`）**、**Raspberry Pi 5（Hailo-10H NPU + VideoCore VII GPU）** 與 **網路攝影機串流節點（WebSocket + Base64 JPEG）** 開發的低延遲雙手體感節奏遊戲系統。  
為保護職場與開發環境隱私，本專區公開的所有架構說明、截圖與原始碼均已**過濾並去敏所有內部網段 IP、帳號密碼、本機磁碟路徑與內部專案代號**，改以環境變數與通用設定佔位符呈現。
:::

只需在鏡頭前伸出雙手做 **張開手掌（OPEN ✋）** 與 **握拳（FIST ✊）** 動作即可遊玩上下雙軌節奏音符，克服嵌入式鏡頭窄視角（FOV）與空間限制，不需全身入鏡即可達到流暢體感互動。

---

## 一、端到端系統架構圖

```mermaid
flowchart TB
    CAM["網路串流攝影機節點<br/>WebSocket JSON + Base64 JPEG (640×640)"]
    RCV["串流接收層 recamera_receiver.py<br/>TCP_NODELAY + Drop-Oldest 最新幀隊列 + 1.8s 看門狗"]
    DET["四層手勢引擎 hand_detector.py<br/>非同步擷取 / 左右手鏡像分配 / 幾何狀態分類"]
    HAILO["Tier 4 首選：Hailo-10H NPU (hailo_backend.py)<br/>Palm SSD (192×192) → Affine 旋轉裁切 → Landmarks (224×224)"]
    FALLBACK["自動降級備援（無 NPU 或桌面測試時）<br/>Tier 1 GestureRecognizer → Tier 2 Hands Lite → Tier 3 OpenCV 凸包"]
    GAME["GPU 遊戲引擎 game.py<br/>Raspberry Pi 5 VideoCore VII (SDL2 opengles2) + 紋理快取"]
    DISP["MEMS 雷射投影顯示輸出<br/>DSI-1: 800×600 @ 60Hz + 雙軌音符與右下角 PiP 骨架預覽"]

    CAM --> RCV --> DET
    DET --> HAILO
    DET -. 硬體不可用時無縫降級 .-> FALLBACK
    HAILO --> GAME
    FALLBACK --> GAME
    GAME --> DISP
```

---

## 二、核心技術原理拆解

### 1. 抗卡頓低延遲 WebSocket 串流原理（`recamera_receiver.py`）
無線網路環境（Wi-Fi）傳輸高頻率 Base64 JPEG 時，若直接於 WebSocket 回呼執行影像解碼，會導致封包堆積並造成數秒級操作延遲。本系統採用三層最佳化：

1. **`TCP_NODELAY = 1` 停用 Nagle 演算法**：強制 socket 即時送出小型控制訊框，不等待緩衝湊滿才傳輸。
2. **網路接收與 JPEG 解碼雙執行緒解耦（Drop-Oldest / Latest-Only）**：
   - WebSocket 接收執行緒 `_on_message()` 僅寫入 `_pending_b64` 並遞增 `_pending_seq`，透過 `threading.Event` 喚醒解碼執行緒。
   - 若 Wi-Fi 短暫突發大量舊影格，解碼執行緒 `_decode_loop()` 永遠只讀取**最新一幀 (`_pending_seq`)** 呼叫 `cv2.imdecode`，直接丟棄過時影格以維持最小端到端延遲（End-to-End Latency）。
3. **1.8 秒主動停頓看門狗（Stall Watchdog）**：
   - 標準 WebSocket ping/pong timeout 通常需等待 `10–15` 秒才會發現無線斷線。
   - 獨立的 `_watchdog_loop()` 每 `0.5` 秒檢查一次 `last_msg_time`，一旦超過 `1.8s` 無新訊框即主動 `ws.close()` 並在 `0.3s` 後重連；UI 端同時保留 `3.5s`（`ALIVE_GRACE_SEC`）連線狀態寬限，避免畫面狀態燈號頻繁閃爍。

---

### 2. Hailo-10H NPU 雙模型串聯與 Affine 座標反投影（`hailo_backend.py`）
為了在邊緣端解放 Raspberry Pi 5 CPU 資源給遊戲與音訊混音，手勢骨架推論卸載至 **Hailo-10H NPU（~30+ FPS）** 執行兩階段串聯推論：

1. **補黑邊正方形前處理 (`_pad_to_square`)**：將任意長寬比畫面等比例補零成正方形，紀錄偏移量 `(pad_x, pad_y)` 與邊長 `sq_side`。
2. **Stage 1 — 手掌偵測模型 (`hand_detector_h10.hef`, `192×192`)**：
   - 於記憶體建立 **2,016 個 MediaPipe Palm Anchors**（特徵圖尺度 $24 \times 24 \times 2 + 12 \times 12 \times 6 = 2016$）。
   - 將 NPU 輸出張量通過 Sigmoid 機率篩選（`score_thresh = 0.45`）並以 IoU 門檻 `0.30` 執行雙手 NMS（`max_keep = 2`）。
3. **手掌方向對齊與 Affine Crop**：
   - 讀取手掌偵測框內的 **腕關節 (`kp0`)** 與 **中指掌骨 (`kp2`)** 座標，計算方向向量 $(v_x, v_y)$ 與手掌旋轉角 $\theta = \text{atan2}(v_x, -v_y)$。
   - 透過 `cv2.getRotationMatrix2D` 與 `cv2.warpAffine` 將傾斜的手掌即時轉正並縮放為 `224×224` ROI。
4. **Stage 2 — 21 關鍵點迴歸 (`hand_landmarks_h10.hef`, `224×224`) 與反投影**：
   - NPU 輸出 `(21, 3)` 關鍵點座標後，利用反仿射變換矩陣 $M^{-1}$（`cv2.invertAffineTransform(M)`）將點位還原回正方形畫布，再扣除 `(pad_x, pad_y)` 並除以原始寬高，精準反投影至原圖 `[0.0, 1.0]` 正規化座標。

---

### 3. 四層自動降級與幾何手勢判定（`hand_detector.py`）
確保專案在 **有無 NPU、有無 MediaPipe 模型、或純 OpenCV 環境** 皆可運作，啟動時依序探測四層引擎：

| 優先序 | 引擎層級 | 核心技術與適用情境 |
| :---: | :--- | :--- |
| **Tier 4** | **Hailo-10H NPU（首選）** | 雙 `.hef` 模型於 NPU 硬體推論，CPU 佔用極低 |
| **Tier 1** | MediaPipe `GestureRecognizer` | Tasks API 專用手勢分類模型＋21 點幾何輔助判定 |
| **Tier 2** | MediaPipe `Hands Lite` | Solutions API（`complexity=0`）輕量級關鍵點推論 |
| **Tier 3** | **OpenCV 凸包缺陷法（零模型）** | HSV 雙區間膚色遮罩 + 形態學開／閉運算 + `convexityDefects` 指縫夾角 $< 90^\circ$ 計數 |

**幾何手勢分類邏輯（`_classify_by_landmarks`）**：
- 對食指、中指、無名指、小指（指尖 `8, 12, 16, 20` 與掌指關節 MCP `5, 9, 13, 17`），分別計算相對手腕（`0`）的歐氏距離 $d_{\text{tip}}$ 與 $d_{\text{mcp}}$。
- 當滿足 $d_{\text{tip}} > 1.15 \times d_{\text{mcp}}$ 的手指數量 $\ge 3$ 判定為 **OPEN（張開）**；若 $\le 1$ 則判定為 **FIST（握拳）**。
- 畫面水平鏡像（`cv2.flip(frame, 1)`）後，依 `wrist.x` 由左至右分配為 **左手（LEFT，控制上軌）** 與 **右手（RIGHT，控制下軌）**。

---

### 4. VideoCore VII GPU 紋理快取與雙軌節奏狀態機（`game.py`）
Raspberry Pi 5 在 `800×600` 輸出下若每幀重繪大量中文字與發光圖元，CPU 軟體渲染容易掉幀。`RenderBackend` 採用雙模設計：

- **GPU 硬體加速路徑（`pygame._sdl2.video.Renderer`, `opengles2`）**：
  - 將文字（`_text_cache`）與向量繪製的六邊形掌紋／方形握拳音符／打擊擴散環（`_sprite_cache`）在首次繪製時烘烤為 **GPU Texture** 駐留 VRAM，後續每幀只需極低開銷的硬體紋理貼圖（`obj.draw()`）。
  - 攝影機 PiP 小窗透過預建 Texture `.update(surf)` 直接刷新，避免重複配置顯存。
- **遊戲狀態機與防誤判時間窗**：
  - 流程：`CALIBRATE`（雙手依序保持 OPEN 1.2s 與 FIST 1.2s 完成校準）→ `COUNTDOWN`（3 秒倒數並啟動混音）→ `PLAYING` / `PAUSED` → `RESULTS`（S/A/B/C/D 評級結算）。
  - **雙軌打擊判定**：手勢狀態由 `UNKNOWN`／另一動作 **切換瞬間（Edge-Triggered）** 開放完整 `GOOD_WIN (0.45s)` 判定；持續維持正確手勢時則僅觸發 `PERFECT_WIN (0.14s)` 精準點位，兼顧體感容錯與節奏感。

---

## 三、實機運作畫面展示（已過濾隱私背景）

| 雙手姿勢校準階段 (`CALIBRATE`) | 雙軌節奏遊玩階段 (`PLAYING`) |
| :---: | :---: |
| ![雙手校準畫面](/projects/hand-gesture-game/shot_calib.png) | ![雙軌節奏遊玩畫面](/projects/hand-gesture-game/shot_playing.png) |
| 導引玩家依序保持 `OPEN` 與 `FIST` 1.2 秒 | 上軌左手、下軌右手，右下角即時渲染手部 PiP 與 GPU 幀率 |

---

## 四、程式碼模組導覽（已全數去敏）

請使用左側目錄分頁檢視各模組完整架構與過濾私密資訊後的程式碼：

1. **[模組 1：主程式入口、FIFO 管道與安全部署腳本](/platform/projects/hand-gesture-game/01-entry-and-deploy)** — `main.py`、啟動腳本與環境變數化部署工具
2. **[模組 2：抗卡頓低延遲 WebSocket 串流接收器](/platform/projects/hand-gesture-game/02-recamera-streaming)** — `recamera_receiver.py`
3. **[模組 3：Hailo-10H NPU 與四層自動降級手勢引擎](/platform/projects/hand-gesture-game/03-hailo-npu-and-detector)** — `hailo_backend.py`、`hand_detector.py`
4. **[模組 4：VideoCore VII GPU 遊戲引擎與雙軌渲染](/platform/projects/hand-gesture-game/04-gpu-game-engine)** — `game.py`

