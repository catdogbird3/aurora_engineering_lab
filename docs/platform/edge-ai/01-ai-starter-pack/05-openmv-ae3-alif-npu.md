# 第 31 章｜OpenMV AE3：Alif 雙 NPU 視覺開發板 × OpenMV IDE 實戰

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Gm-SapSDS4qEfo6em4gQAw`）。
:::

*用途定位：用最短路徑學會「AI 看得見」——在 MCU 上擷取影像、做物件辨識，並把結果送給另一顆 MCU。以下依 OpenMV／Alif 2026 年官方資料整理。*

![OpenMV AE3 正面實物（圖片來源：OpenMV 官方）](https://openmv.io/cdn/shop/files/ae3-front-v6_1000x.jpg?v=1770061369)

## 31.1 它到底是什麼？使用哪家 IC？

**OpenMV 是開發板／韌體／IDE 生態系統；Alif Semiconductor 才是 AE3 主控晶片的製造商。** OpenMV AE3 不是採用新唐或英飛凌作為主控，而是使用 **Alif Semiconductor 的 Ensemble E3 SoC**。OpenMV 官方提供的核心處理器資料表列出型號 **AE302F80F55D5AE**。

| 零組件／功能 | 型號、品牌及實際定位 | 新手應理解的重點 |
|---|---|---|
| **主控 SoC** | **Alif Semiconductor Ensemble E3，AE302F80F55D5AE** | MCU 核心、AI NPU、記憶體與周邊的主體，不是 OpenMV 自製晶片 |
| CPU | 2× Arm Cortex-M55：高效能 HP 400 MHz＋高效率 HE 160 MHz | 可區分即時視覺與低耗電常駐工作 |
| AI 加速 | 2× Arm Ethos-U55 NPU，官方峰值約 **204＋46 GOPS** | 是理論運算能力，不能直接視作所有模型的 FPS |
| 內部記憶體 | 13.5 MB SRAM＋5.5 MB MRAM；另有 32 MB 外部 Flash | MCU／NPU 與傳統單片機不同，能容納更複雜的 AI pipeline |
| 相機 | PAG7936，1 MP 彩色全域快門（Global Shutter） | 適合動態物件、追蹤；不等於沒有所有動態模糊 |
| IMU | LSM6DSM（STMicroelectronics） | 三軸加速度＋陀螺儀，可做感測器融合 |
| ToF 測距 | VL53L8CX（STMicroelectronics），8×8 區域，最遠約 4m | 深度／距離輔助；8×8 不是 64×64 影像 |
| 無線連線 | 板上 Wi-Fi/Bluetooth 模組，所用無線晶片為 **CYW43439（Infineon）** | **主控是 Alif，無線晶片才涉及英飛凌**，別把兩者混在一起 |
| 連接／大小 | USB-C、Qwiic、UART／I²C／SPI 等，板子約 30×30 mm | 適合小型嵌入式視覺原型 |
| 開發語言 | MicroPython；進階可研究韌體原始碼與原廠工具鏈 | 初學者不必先配置完整 C/C++ 編譯與 linker |

> **一分鐘記憶法**  
> **OpenMV = 板子與開發軟體；Alif = 主控 IC 供應商；Arm = Cortex-M55／Ethos-U55 IP；Infineon = 無線晶片供應商之一。**  
> 如果在研究「同級晶片替代」：比的是 Alif Ensemble E3 與其他 Edge AI MCU，不是把 OpenMV 和 MCU 品牌當同一層級。

**官方查證：** [OpenMV AE3 產品頁／原理圖與資料表](https://openmv.io/products/openmv-ae3)｜[OpenMV AE3 繁體中文硬體與 API 快速參考](https://docs.openmv.io/v5.0.1/zh_TW/openmvcam/quickref/openmv-ae3.html)｜[Alif Ensemble E3 產品規格](https://alifsemi.com/ensemble-e3-series/)。

## 31.2 OpenMV IDE 是它自己的嗎？可以做哪些事情？

**是。OpenMV 有專門的 OpenMV IDE，基於 Qt Creator 編輯器核心，為 OpenMV Cam 的 MicroPython 與機器視覺除錯量身設計。** 這是本機電腦上的 IDE，程式執行通常是在 AE3 開發板，而不是在 PC 上跑一個完整模擬器。

| OpenMV IDE 功能 | 真正的用途 | 跟一般 IDE 的差異 |
|---|---|---|
| MicroPython 編輯器＋內建範例 | 撰寫及執行攝影機、GPIO、AI 指令碼 | 連上板子後可從 File → Examples 找相容範例 |
| Connect／Run | 用 USB 連接板子並執行程式 | 不必先建立 CMake／linker 專案 |
| Live Frame Buffer | 即時看鏡頭擷取結果與標註框 | 很適合視覺演算法調參 |
| Serial Terminal | 看 `print()`、偵錯訊息及輸出 | 可量測每次推論時間、辨識結果 |
| Histogram／Threshold Editor | 看色彩分布、設定色彩閾值 | 做追色／找色塊的入門實驗很方便 |
| 模型與資料集工具 | 模型範例、NPU 轉換及相關工具（依版本） | AI 部署仍要檢查模型格式與相容性 |
| 韌體更新／復原 | 管理裝置韌體及重刷 | 正式量產前應控管韌體／IDE 版本 |

**注意：OpenMV IDE ≠ Cursor／Claude Code 那種「AI 自動產生程式碼的 Agent」。** 它的價值是讓你直接用 MicroPython 操控攝影機與 NPU。若希望用 AI 協助寫程式，可先在 VS Code＋Copilot、Cursor、Codex 或 Claude Code 產生／審查 `.py`，再放回 OpenMV IDE 執行、看影格與終端機、修正模型與硬體問題。

官方下載：[OpenMV IDE（Windows／macOS／Linux）](https://openmv.io/pages/download)；官方教學：[OpenMV IDE 全功能介紹](https://docs.openmv.io/v5.0.1/openmvcam/tutorial/tools/ide/index.html)；官方專案原始碼：[OpenMV GitHub](https://github.com/openmv/openmv)。

## 31.3 30 分鐘第一次上板：不必先會訓練 AI

1. 準備 **OpenMV AE3**、可傳資料的 USB-C 線、Windows／macOS／Linux 電腦。先別接 5 V UART 或外部電源。
2. 從上方 OpenMV 下載頁安裝相對應的 IDE；用 USB-C 接上板子；按 IDE 的 **Connect**（插頭圖示），如有韌體更新提示，先閱讀版本與風險再進行。
3. 進入 **File → Examples**，選擇適用目前板子／韌體版本的相機或 AI 範例。按 **Run**（綠色箭頭），從 Frame Buffer 和 Serial Terminal 確認輸出。
4. 接著跑以下兩個簡單 Lab。範例採用 OpenMV 2026 年新版 `machine`／`csi` API；若手上韌體較舊，請依 IDE 內建相容範例調整。

### Lab A：控制 RGB LED（約 5 分鐘）

```python
# OpenMV AE3 / MicroPython
from machine import LED
import time

led = LED("LED_GREEN")
for _ in range(5):
    led.on()
    time.sleep_ms(300)
    led.off()
    time.sleep_ms(300)
print("LED lab done")
```

**驗收：**綠色 LED 閃爍 5 次，Serial Terminal 顯示 `LED lab done`。若失敗，檢查是否連到正確裝置及韌體 API 是否與範例一致。

### Lab B：相機即時取像（約 10 分鐘）

```python
# OpenMV AE3 / MicroPython：只取像，不需要下載額外模型
import csi
import time

cam = csi.CSI()
cam.reset()
cam.pixformat(csi.RGB565)
cam.framesize(csi.QVGA)
clock = time.clock()
while True:
    clock.tick()
    frame = cam.snapshot()
    print("size:", frame.width(), "x", frame.height(),
          "fps:", clock.fps())
```

**驗收：**Frame Buffer 有即時畫面；Serial Terminal 有畫面尺寸與 FPS。影像速度與 USB 畫面更新不同，量測 FPS 要先固定光線、解析度及執行版本。

### Lab C：用板上的模型跑 AI（約 15 分鐘）

選 **File → Examples** 中 AE3 可用的 **BlazeFace 人臉偵測**或 **YOLOv8 物件偵測**範例；透過 `ml` 模組與板上 `/rom` 模型檔執行。在 Frame Buffer 看辨識框，至少記錄 ① 明亮／昏暗光線結果，② 距離改變的辨識效果，③ FPS，④ 誤判／漏判案例。**不要直接把官方宣稱的 30 FPS 當作自己實測值。**

官方一步一步教學：[OpenMV 繁中快速入門](https://docs.openmv.io/v5.0.1/zh_TW/openmvcam/tutorial/quickstart.html)｜[AE3 AI 推論與雙核心範例](https://docs.openmv.io/v5.0.1/openmvcam/quickref/openmv-ae3.html)。

## 31.4 延伸專案：讓攝影機的辨識結果控制 MCU

**原型架構：**`AE3（Camera → NPU 推論 → 事件） → UART／I²C／CAN → 另一顆 MCU（燈號／馬達／警報）`。

**推薦實作順序：**

1. 先用 AE3 自行顯示「有物件／無物件」和信心分數；建立混淆矩陣，不要只看一張成功截圖。
2. 制定最小通訊封包：`SOF | LEN | EVENT | CONFIDENCE | CRC`；先由 AE3 產生假事件，對端 MCU 用 host-side 測試檢查長度、CRC、timeout。
3. 再接真實推論事件：加上連續 N 幀確認、誤判鎖定時間（debounce／hysteresis）、失聯保護；關鍵動作保留 MCU 獨立安全邏輯。
4. 量測 **推論時間、FPS、RAM、長時間穩定性、耗電**。高效能／高效率雙核心有助分工，但是否真正啟用第二核心與第二 NPU，要依官方範例／模型相容性確認。

![OpenMV AE3 官方 Pinout（圖片來源：OpenMV）](https://openmv.io/cdn/shop/files/openmv-ae3-pinout-v3.png?v=1768006260&width=1500)

> **電氣安全一定要看：**側邊 P0–P5 為 3.3 V 邏輯；背面 B2B 的 P6–P9 以及 SWD／JTAG 等部分腳位為 **1.8 V** 參考。**AE3 不耐 5 V GPIO。**在混接 5 V UART 或 3.3 V→1.8 V 訊號時，必須先使用合適的準位轉換器。不要把「板上 USB-C 接受 5 V 供電」誤以為 GPIO 也能吃 5 V。腳位以官網 AE3 Pinout 與硬體版本為準。

## 31.5 應該先選新唐、英飛凌，還是 OpenMV AE3？

| 你想學的核心能力 | 優先路線 | 適合第一個成果 |
|---|---|---|
| MCU 基礎、ISR、UART／CAN、硬體周邊 | 新唐 NuMicro／NuMaker + 官方 Level 1 | GPIO／UART 協定＋狀態機 |
| MCU 感測器 AI、嵌入式工具鏈與產品流程 | 英飛凌 PSOC 6／PSOC Edge + 原廠工具 | 感測資料採集→模型→MCU 部署 |
| **想最直接看到 AI 影像辨識結果** | **OpenMV AE3 + OpenMV IDE** | 取像→辨識框→輸出結果 |
| 要強化 Python／AI Coding 經驗 | VS Code＋Copilot／Cursor／Codex 等 | AI 輔助生成 MicroPython，再回板測試 |
| 需要公司資料不外傳 | 審核後採離線模型＋本機工具 | 本機程式碼審查／生成，不自動外送原始碼 |

**我的建議：**如果對方是 AI／程式新手，先在電腦上學一週 Python，再用 **OpenMV IDE 跑官方範例**；如果對方已有 C／MCU 經驗，則直接做「AE3 偵測事件＋UART 控制外部 MCU」會很有成就感。買板前先確認官方範例是否能對應目前產品硬體與韌體版本、配件需求和交期。

## 31.6 給 AI Coding 工具的一個高品質指令

> 你是熟悉 OpenMV AE3 的 MicroPython 工程師。**主控是 Alif Ensemble E3，開發環境是 OpenMV IDE，程式須符合最新版 OpenMV 官方 `csi`、`machine` 與 `ml` 文件。**請幫我設計「攝影機偵測到指定物件後，透過 UART4 通知另一顆 MCU」的最小範例。先列：對應官方 API 文件、板子接腳、UART 電平、封包格式（長度與 CRC）、錯誤處理、FPS 量測、測試方法。先輸出可在 OpenMV IDE 貼上測試的程式，**禁止捏造不存在的函式或引腳**；沒有官方 API 依據的地方標示待確認。不要替我自動燒錄、修改 bootloader 或執行外部命令。

## 31.7 官方連結索引（方便直接照做）

- [OpenMV AE3 官方產品頁：規格、原理圖與主控 Datasheet](https://openmv.io/products/openmv-ae3)
- [Alif Semiconductor Ensemble E3 SoC 官方產品介紹](https://alifsemi.com/ensemble-e3-series/)
- [Alif E3 原廠資料表](https://alifsemi.com/download/ADTS0007)
- [OpenMV AE3 官方繁體中文技術文件／腳位／AI 範例](https://docs.openmv.io/v5.0.1/zh_TW/openmvcam/quickref/openmv-ae3.html)
- [OpenMV IDE 官方下載（Windows／macOS／Linux）](https://openmv.io/pages/download)
- [OpenMV 官方繁體中文快速入門](https://docs.openmv.io/v5.0.1/zh_TW/openmvcam/tutorial/quickstart.html)
- [OpenMV IDE 操作、影格檢視、Histogram、模型工具](https://docs.openmv.io/v5.0.1/openmvcam/tutorial/tools/ide/index.html)
- [OpenMV GitHub：Firmware、IDE、Examples](https://github.com/openmv/openmv)

**章末驗收：**□ 知道主控是 Alif 而非 OpenMV 自製　□ 認識雙 M55 與雙 NPU　□ 在 OpenMV IDE 實際跑 LED／取像　□ 能找到 AI 範例與 FPS　□ 能說明 3.3 V／1.8 V 腳位區別　□ 能設計最小 AE3→MCU 控制流程。
