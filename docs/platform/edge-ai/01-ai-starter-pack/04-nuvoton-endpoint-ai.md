# Part 4｜Edge AI 實戰：新唐 Nuvoton 路線

## 4.1｜新唐 Nuvoton 官方教學｜從零到 Endpoint AI

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Tfc3qikYSwaWtlRwHI-Law`）。
:::

*把看影片、下載 BSP、跑 Sample Code、部署模型排成一條路線；先做再買高階板。*

> **一分鐘結論｜新手走哪條路？**
>
> 沒寫過 MCU：NuMicro Level 1（繁中）→ NuMaker-M032SE 或 NuMaker-M252SD → GPIO／UART／PWM／ADC。
> 會基本 C、想做感測 AI：NuMaker-IoT-M467 → NuEdgeWise／TFLite Micro → 感測器分類。
> 熟悉嵌入式、想學 NPU：NuMaker-X-M55M1D → NuML Studio → M55M1 上板推論。

### 先收藏這 6 個官方入口

| **資源**                         | **可學到什麼**                                    | **如何使用**                   |
|----------------------------------|---------------------------------------------------|--------------------------------|
| NuMicro Level 1 Workshop（繁中） | GPIO、Timer、I²C、UART、SPI、ADC、PWM、WDT 等示例 | 先看介紹，再對照範例燒錄       |
| NuDeveloper Ecosystem            | 工具鏈、BSP、開發板與 Nu-Link 的定位              | 第一次開專案前先看             |
| Nuvoton Training Courses         | 官方工作坊與課程封存頁                            | 確認日期、語言與是否開放報名   |
| 2024 Level 2 AI Workshop（封存） | M467、G-sensor、TensorFlow Lite 手勢辨識          | 借用課程教材練習，不是現行招生 |
| NuML Studio（2026 推出）         | 採集與轉換資料、TFLM 模型、產生韌體專案           | 具備 MCU 基礎再學              |
| Nuvoton AI Resource              | M55M1 工具影片、應用 Demo                         | 學完模型再找實作參考           |

> **小提醒：影片能看 ≠ 每場 Workshop 都可報名**
>
> Level 1 是可持續使用的教學影片與範例；2024 年 Level 2 AI Workshop 屬於活動檔案（2024/07/10）。
> 教材可參考，但開課日期、名額、板子借用、講義下載權限要以官方最新頁面為準。

### 新唐工具名稱一次分清楚

- BSP／Sample Code：硬體周邊操作程式（先搞定 GPIO、UART、Timer、ADC）。

- Nu-Link：新唐的燒錄／除錯工具與介面；選開發板前確認是否內建。

- NuEdgeWise：較早期的 TinyML 工作流程及範例資源，M467 的 2024 AI 教材使用此路線。

- NuML Studio：2026 年推出的 GUI 工具，可做感測資料蒐集、格式轉換，並輔助模型部署與產生工程。

- Ethos-U55 NPU：M55M1 晶片的硬體加速單元；不是所有 NuMicro 板子都有 NPU。

## 4.2｜新唐開發板選購｜照課程選，比看規格有效

*先決定要學韌體基礎、感測器 TinyML，還是搭 NPU 的視覺／語音。*

| **板子／套件**          | **學習目標**                                      | **定位**                     |
|-------------------------|---------------------------------------------------|------------------------------|
| NuMaker-M032SE          | GPIO、UART、I²C、SPI、ADC、Timer、PWM             | 第一次 MCU／Level 1          |
| NuMaker-M252SD          | 搭 Level 1 系列理解 MCU 周邊、進入低功耗主題      | 初階 MCU 替代選擇            |
| NuMaker-IoT-M467        | 感測器資料、IoT、G-Sensor 手勢辨識、TinyML        | 有 MCU 基礎的 AI 入門        |
| NuMaker-X-M55M1D        | Cortex-M55 + Ethos-U55 NPU，音訊、感測器及影像 ML | Endpoint AI 進階             |
| NuMaker-GestureAI-M55M1 | 手勢辨識／視覺 AI 模組與 Demo                     | 特定應用展示，先查供應與配件 |

上表是「可學到什麼」的定位，不表示每塊板子都含相機、螢幕、麥克風或所有感測器；配件、介面、SDK 與範例都要逐項核對。未查核實際報價，因此不將猜測價格寫入選購表。

### 買哪塊？一張決策表

> 1\. 沒碰過嵌入式／C：先只看 Level 1 影片；確認喜歡後選 M032SE（官方 Workshop 有直接推薦）。
>
> 2\. 已會 MCU 周邊、希望花少量時間做 TinyML：先看 2024 M467 手勢教材，確認範例、BSP 和套件供應，再考慮 IoT-M467。
>
> 3\. 目標是模型上 NPU、量測 RAM／推論延遲：評估 M55M1D；先開 NuML Studio 教學影片，看能否跑完資料→專案流程。
>
> 4\. 單純想學 ChatGPT／Claude／Gemini：完全不必買 MCU 板，把預算留給真正需要的課程或硬體。

> **下單前核對（建議截圖留存）**
>
> □ 完整訂購料號與板版次　□ 台灣供應與售後　□ USB／線材／供電規格
> □ Debug／Nu-Link 是否內建　□ BSP、Sample Code、IDE 支援版本
> □ 官方影片用的是不是同一塊板　□ 感測器／相機／麥克風是否需外接
> □ 文件下載權限及工具授權　□ 是否有適用範例與常見問題紀錄

### 英飛凌 vs 新唐：兩條路線怎麼選？

| **你的第一個目標** | **英飛凌方向**                  | **新唐方向**                  |
|--------------------|---------------------------------|-------------------------------|
| MCU 基礎           | PSOC 6：ModusToolbox UART/PWM   | NuMicro Level 1：M032SE       |
| 感測資料＋簡單 AI  | PSOC 6 AI Kit＋DEEPCRAFT Studio | M467＋NuEdgeWise／TFLM        |
| 進階 MCU AI        | PSOC Edge E84 與工具鏈          | M55M1＋NuML Studio／Ethos-U55 |
| 主要考量           | 先有清楚 Lab／BSP／感測器支援   | 先有清楚 Lab／BSP／感測器支援 |

## 4.3｜新唐動手做 Lab｜從周邊控制做到 NPU 推論

*每一關都有「輸入、步驟、驗收」。先確認官方範例相容，再自行加功能。*

### Lab N1｜GPIO 呼吸燈（M032SE，Level 1）

> 1\. 準備：選 M032SE（或該 Level 1 影片實際示範的支援板）、USB 連線、官方 BSP、編譯／燒錄工具；依原廠教學確認板上 LED 管腳與有效電位。
>
> 2\. 先跑 GPIO Sample Code，確認按鍵或輸出模式有反應；用 Serial／LED 記錄成功結果。
>
> 3\. 再跑 PWM Sample Code，觀察固定 duty 與動態 duty（呼吸燈）的差異；抄下 PWM 頻率、週期、duty 範圍。
>
> 4\. 驗收：LED 行為與預期一致、編譯／燒錄可重現，能說明 PWM duty 如何影響視覺效果。

> **Lab N1 排錯：編得過但燈不動？**
>
> 先查：板型／BSP 版本、LED pinmux、active high/low、USB 供電、PWM channel、設定腳是否被其他模組占用。
> 不要直接複製網路上其他 NuMicro 型號的 pin 定義。

### Lab N2｜UART 可變長封包＋ADC（Level 1）

> 1\. 先跑 UART Sample Code：用終端機發送不同長度字串，確認 timeout 收包機制，記錄鮑率和緩衝區長度。
>
> 2\. 加入簡單命令：例如 STATUS?、LED=ON；回覆 OK／ERR，避免把不完整封包誤當有效指令。
>
> 3\. 再照 ADC 範例觀察通道讀值；官方影片另有以 bandgap 估測電池電壓的教學，可研究換算與校正。
>
> 4\. 驗收：有 log 證明輸入／回覆；寫出封包邊界、timeout、錯誤碼與至少 3 個異常測試。

> **避免硬套範例**
>
> 官方 UART timeout 與 ADC bandgap 影片使用特定系列／設定；移植其他開發板時請逐項檢查 ADC 參考電壓、硬體通道、時脈與 API 差異。

### Lab N3｜M467 感測器手勢分類（2024 教材路線）

> 1\. 先看 2024 Level 2 AI Workshop 講義：NuMaker-IoT-M467、G-Sensor 與 TensorFlow Lite 手勢辨識課程大綱。
>
> 2\. 依講義準備正確 BSP、Nu-Link Driver、NuEdgeWise 環境與支援的 IDE；舊版工具若無法安裝，先查原廠更新資訊。
>
> 3\. 蒐集至少 3 類手勢，每類清楚標記並分開訓練／驗證／測試資料；檢查類別數與收集條件。
>
> 4\. 訓練／匯出相容模型，將推論結果從 UART 印出；測試新使用者及不同速度手勢。
>
> 5\. 驗收：有混淆矩陣、成功／失敗 log，以及模型大小與 RAM／推論延遲的實測紀錄。

## 4.4｜NuML Studio｜新唐 2026 Endpoint AI 工具上手

*官方 2026/05/13 公告：從資料採集、轉換到 AI 專案產生的 GUI 工作流程。*

### Lab N4｜M55M1：做一次可量測的板上模型

> 1\. 先看 NuML Studio 官方教學影片和 M55M1 Board 文件；確認 NuML Studio、工具鏈、板版次與韌體的相容性。
>
> 2\. 選定任務：例如 G-Sensor 手勢、16 kHz 音訊關鍵字，或相容相機的影像分類（硬體配件依實際板卡）。
>
> 3\. 蒐集原始資料，匯出 CSV／WAV／JPG；保留採樣率、日期、收集裝置與標籤資訊。
>
> 4\. 用支援的訓練流程建立量化模型；可採官方整合的 Edge Impulse 雲端路徑，或在可支援前提下匯入自訓模型。
>
> 5\. 在 NuML Studio 產生 Keil 或 VS Code／GCC 專案，確認前處理、模型、I/O 範例及 Ethos-U55 函式庫是否正確配置。
>
> 6\. 燒錄並測試；輸出類別／信心值，記錄 Flash、RAM、單次推論延遲、模型大小，以及 10 次以上具不同條件的測試。

> **NuML Studio 與 NuEdgeWise 不能混為一談**
>
> M467 舊版工作坊較常看到 NuEdgeWise；NuML Studio 是 2026 年發布的新一代 GUI 流程。
> 不同系列與不同版本的模型轉換、TFLite Micro／NPU 支援可能不一樣；「能匯入模型」不代表所有算子都可在 NPU 上加速。

### 四種最常見的 Edge AI 卡關

| **症狀**           | **排查方向**                                         |
|--------------------|------------------------------------------------------|
| 能訓練，無法部署   | 模型算子／量化格式、工具版本、RAM／Flash 預算        |
| 可燒錄，但推論不對 | 資料前處理、維度、音訊取樣率、標籤順序、量化參數     |
| 電腦準、板上不準   | 裝置感測器差異、環境噪音、資料洩漏、推論前處理不一致 |
| 沒看到 NPU 加速    | NPU 支援算子／編譯與執行設定、是否回退 CPU           |

### 新唐官方資源｜可點擊網址

**• 官方 Level 1 中文教學播放清單  
** [https://www.nuvoton.com/support/video-zone/playlist/youtube-PL-PL0M6qIz4YrQ0rQsbNkfPQqJuni76b-5yQ/?listId=youtube-PL-PL0M6qIz4YrQ0rQsbNkfPQqJuni76b-5yQ](https://www.nuvoton.com/support/video-zone/playlist/youtube-PL-PL0M6qIz4YrQ0rQsbNkfPQqJuni76b-5yQ/?listId=youtube-PL-PL0M6qIz4YrQ0rQsbNkfPQqJuni76b-5yQ)

**• Level 1 Workshop 與推薦板卡／課程逐項連結  
** [https://forum.nuvoton.com/zh/experience-sharing/training-courses/13689](https://forum.nuvoton.com/zh/experience-sharing/training-courses/13689)

**• 官方 Workshop 清單（先查日期與報名）  
** [https://www.nuvoton.com/support/learning/training-courses/](https://www.nuvoton.com/support/learning/training-courses/)

**• 2024 Level 2 AI Workshop 封存介紹  
** [https://www.nuvoton.com/support/learning/training-courses/TSNuvotonTrainingCourses-000045/](https://www.nuvoton.com/support/learning/training-courses/TSNuvotonTrainingCourses-000045/)

**• 2024 M467 AI Workshop 原廠講義 PDF  
** [https://www.nuvoton.com/export/sites/nuvoton/files/product-related-information/Workshop/2024/2024-NuMicro-training-course_AI.pdf](https://www.nuvoton.com/export/sites/nuvoton/files/product-related-information/Workshop/2024/2024-NuMicro-training-course_AI.pdf)

**• NuMaker-IoT-M467 官方板卡頁  
** [https://www.nuvoton.com/board/numaker-iot-m467/](https://www.nuvoton.com/board/numaker-iot-m467/)

**• M55M1 系列與 NPU 規格  
** [https://www.nuvoton.com/products/microcontrollers/arm-cortex-m55-mcus/m55m1-series/index.html](https://www.nuvoton.com/products/microcontrollers/arm-cortex-m55-mcus/m55m1-series/index.html)

**• NuML Studio 2026 發表／能力說明  
** [https://www.nuvoton.com/news/news/all/TSNuvotonNews-000612/](https://www.nuvoton.com/news/news/all/TSNuvotonNews-000612/)

**• NuML Studio M55M1 影片教學  
** [https://www.nuvoton.com/support/video-zone/search/youtube-V-9yMK2GhTGZo/](https://www.nuvoton.com/support/video-zone/search/youtube-V-9yMK2GhTGZo/)

**• Nuvoton AI Resource｜實作影片與流程  
** [https://www.nuvoton.com/ai/resource/](https://www.nuvoton.com/ai/resource/)

**• NuMaker-GestureAI-M55M1 模組介紹  
** [https://www.nuvoton.com/board/numaker-gestureai-m55m1/](https://www.nuvoton.com/board/numaker-gestureai-m55m1/)

**• M55M1 中文入門電子書（PDF）  
** [https://www.nuvoton.com/export/resource-files/zh-tw--M55M1_eBook_TC.pdf](https://www.nuvoton.com/export/resource-files/zh-tw--M55M1_eBook_TC.pdf)

資料核對日：2026-11-04。M467 的 AI 工作坊為 2024 年舊活動；連結是可供學習的原廠教材，不代表現正招生。

> **把這份教材變成真正的作品**
>
> 第一週：用一款 AI 幫自己整理筆記與查核來源。
> 第二週：做新唐 Level 1 GPIO／PWM／UART 實驗，留下程式與結果。
> 第三至四週：選英飛凌或新唐的一條 Edge AI 工具鏈，完成資料集、模型與板上推論。
> 最後交出：Git／程式版本、測試紀錄、失敗案例與下一步。
