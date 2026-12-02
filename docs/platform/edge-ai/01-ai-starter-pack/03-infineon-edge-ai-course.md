# Part 3｜Edge AI 實戰：英飛凌 PSOC 路線

## 3.1｜官方課程導航：先學通用 AI，再選 Edge AI - 英飛凌篇

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`Gng31uljQEC2qaUUDqGTMg`）。
:::

*課程是學習入口，不代表所有課都需要買板；影片、報名、授權與活動開放情況以主辦單位為準。*

### 第一站｜沒有工程背景也能上的 AI 課

| **官方資源**                       | **適合程度**     | **建議學習目標**                      |
|------------------------------------|------------------|---------------------------------------|
| OpenAI Academy｜AI Foundations     | 零基礎           | 理解 LLM、提示詞、應用與限制          |
| Claude Academy｜Getting started    | 零基礎           | 學會第一段提示詞、附檔與任務規劃      |
| Google AI Essentials（繁中）       | 零基礎           | 工作實際應用、提示詞與負責任使用      |
| Google AI Professional Certificate | 入門後選修／付費 | 研究、資料分析、內容創作、App 原型    |
| Infineon Academy                   | 有工程興趣       | 循課程／影片認識 MCU、感測器、Edge AI |

免費與付費說明：OpenAI Academy、Claude Academy 有開放的學習資源；Google AI Essentials／Professional Certificate 的實際費用、試用與地區資格以報名頁為準。Infineon Academy 官方說明可用 myInfineon 帳號免費使用訓練資源。

### 第二站｜你提供的英飛凌 PSOC Edge AI 培訓連結

> **精選課程入口｜已核對網域，活動細節請點頁面確認**
>
> 活動連結（移除追蹤參數）：
> https://livestream.infineon.com/twpsoc_edg_ai_training_advance_1_1
> 用途：列為 PSOC Edge AI 進階研習／活動參考入口。
> 查證註記：截至 2026-11-04，該頁公開抓取內容為動態嵌入框，無法獨立確認講師、時段、是否仍可報名或錄影回放，因此不在教材中臆測議程。

### 第三站｜跟著英飛凌官方教學做出第一個 MCU 專案

> 1\. PSOC 6 入門：先完成「Introduction to PSOC 6 and ModusToolbox using UART and PWM」；建立工程、燒錄、讀 UART log、調 PWM。
>
> 2\. 工具鏈熟悉：安裝 ModusToolbox，認識 Board Support Package (BSP)、Device Configurator、程式下載與除錯。
>
> 3\. Edge AI 概念：觀看「Introducing Edge AI / Machine Learning」，理解微控制器上部署模型的限制。
>
> 4\. 模型流程：依「DEEPCRAFT Studio Part 1: An introduction」建立模型專案，再學 Studio Accelerator 的資料與模型流程。
>
> 5\. 準備升階：有相容硬體後，嘗試「PSOC Edge E84 Development Ecosystem」以及電腦視覺模型課程。

> **重要觀念｜生成式 AI ≠ MCU Edge AI**
>
> ChatGPT／Claude／Gemini 屬於通用生成式 AI 工具；PSOC 6、PSOC Edge 練的多為感測、聲音分類、喚醒詞、物件辨識等可部署的小型模型。
> 一般 MCU 評估板不能直接當作能跑完整雲端等級大型語言模型的設備；請先定義模型大小、RAM、Flash、延遲與功耗預算。

## 3.2｜開發板怎麼買：依需求選，不要衝動刷卡

*最划算的板子，是你能跟著現成教學，把程式真正跑起來的那一片。*

<table style="width:100%;">
&lt;colgroup&gt;
&lt;col style="width: 32%" /&gt;
&lt;col style="width: 43%" /&gt;
&lt;col style="width: 23%" /&gt;
&lt;/colgroup&gt;
<thead>
<tr class="header">
<th><strong>路線／板子</strong></th>
<th><strong>適合你做的事</strong></th>
<th><strong>台灣單片參考價</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td>0 元／只用電腦</td>
<td>提示詞、公開資料分析、NotebookLM、Python／模擬資料</td>
<td>NT$0（平台依方案）</td>
</tr>
<tr class="even">
<td>PSOC 6 AI Evaluation Kit<br />
CY8CKIT-062S2-AI</td>
<td>UART、PWM、感測器、PDM 麥克風、Edge ML 入門</td>
<td>約 NT$1,400–1,600</td>
</tr>
<tr class="odd">
<td>PSOC Edge E84 AI Kit<br />
KIT_PSE84_AI</td>
<td>進階 NPU／音訊、感測器、搭配相機做簡易視覺實驗</td>
<td>約 NT$2,300–2,600</td>
</tr>
<tr class="even">
<td>PSOC Edge E84 Evaluation Kit<br />
KIT_PSE84_EVAL</td>
<td>更多擴充介面／顯示與系統整合、實驗室等級原型</td>
<td>約 NT$9,300 起</td>
</tr>
</tbody>
</table>

價格為 2026-11-04 查到的台灣通路公開標價範圍，非保證報價；稅金、運費、庫存、產品套裝料號都可能改變。特別注意 KIT_PSE84_AI（AI Kit）與 KIT_PSE84_EVAL（大型 Evaluation Kit）不是同一套。

### 我會推薦的新手採購順序

> 1\. 完全新手：先不買。完成第 15 章的七天任務；確認願意繼續學嵌入式／Edge AI。
>
> 2\. 想學 C、韌體與感測器 AI：優先買 CY8CKIT-062S2-AI，因為有明確的官方搭配入門課程。
>
> 3\. 已會 C／GPIO／UART、主要目標是 AI 語音與視覺：再看 KIT_PSE84_AI；依官方 Lab 確認實際需求。
>
> 4\. 需要更多顯示、介面、SoM 擴展：才考慮較貴的 KIT_PSE84_EVAL，避免為用不到的周邊買單。

> **下單前 8 點檢查**
>
> □ 型號完整正確　□ 通路現貨與含稅價　□ Windows／Linux 軟體支援
> □ 官方 BSP／範例可下載　□ 板上感測器有無滿足需求　□ Debugger 是否內建
> □ 需要 USB／排線／外接電源嗎　□ 課程 Lab 是否對應同一料號

## 3.3｜Edge AI 跟做實驗：從 LED 到模型上板

*以下是教學建議的實驗順序；請以各板官方文件、Pin Map 和範例專案為最終依據。*

### Lab 0｜純電腦版：先理解 AI 模型需要什麼

- 工具：公開資料、Python／試算表、任一通用 AI。

- 練習：用手機記錄「安靜／敲桌／拍手」三種聲音標籤；也可用公開資料集避免採集他人聲音。

- 輸出：資料表、訓練／驗證／測試劃分方案、可能影響分類的背景噪音因素。

- 驗收：至少說明類別是否平衡、資料如何收集、測試樣本為何不能和訓練錄音重複。

### Lab 1｜PSOC 6：UART 輸出與 PWM 控制

> 1\. 安裝官方 ModusToolbox；依官方「Module 01」選擇板子 BSP 與建立工程。
>
> 2\. 照課程用 UART 印出啟動訊息和目前狀態；不要猜 pinmux 和鮑率，依官方範例設定。
>
> 3\. 調整 PWM 頻率／占空比，觀察 LED 或量測輸出；記錄設定與實驗結果。
>
> 4\. 增加一次錯誤情境：例如 USB 連接埠選錯、BSP 型號選錯；練習 Debug。

### Lab 2｜PSOC 6：感測資料蒐集與簡單分類

> 1\. 挑板上麥克風、IMU 或其他有官方支援的感測器；先確認是否有 Streaming firmware。
>
> 2\. 收集不同類別資料，記錄環境、量測單位、取樣頻率與標籤方式。
>
> 3\. 在 DEEPCRAFT Studio 使用 Accelerator／入門工作流程建立第一版模型。
>
> 4\. 檢查 confusion matrix；測試換環境或不同人的資料，避免只對原始環境準確。

### Lab 3｜上板部署：讓模型真的在裝置上跑

> 1\. 依官方工具流程將模型轉為可部署的版本，確認支援的裝置和格式。
>
> 2\. 燒錄至目標板並輸出推論結果（例如分類名稱、信心分數）。
>
> 3\. 量測與紀錄 Flash、RAM、推論延遲、模型大小；有儀器再加功耗。
>
> 4\. 記錄至少 10 次輸入測試，包含正常情況、背景噪音與錯誤輸入。

### Lab 4｜PSOC Edge E84：進階音訊或影像辨識

- 音訊線：PDM 麥克風 → 音訊前處理 → 喚醒詞／聲音事件辨識；重點看延遲與雜訊耐受。

- 視覺線：相容 Camera → 收集並標註影像 → 模型訓練 → 物件分類／偵測；重點看硬體相容性和場景泛化。

- 可先看官方「Rock, Paper, Scissors detection showcase」與「DEEPCRAFT Studio Part 7: Computer Vision」。

- 驗收：板上確實完成推論、有 serial log 或顯示結果、有測試報告，而不是只展示雲端訓練曲線。

> **一頁式 Edge AI 實驗報告格式**
>
> 專案名稱／日期／板子料號／韌體版本／模型來源與版本／資料集來源
> 輸入感測器／採樣率／前處理／模型大小／Flash 與 RAM／單次推論延遲
> 各類 precision／recall 或 confusion matrix／測試場域／失敗案例／改善計畫

## 3.4｜八週養成路線：從 AI 工具到能展示的作品

*前四週偏無程式；後四週走韌體與 Edge AI。沒有買板也能完成前半段。*

| **時間** | **主題與每週任務**                | **可驗收成果**           |
|----------|-----------------------------------|--------------------------|
| W1       | 通用 AI 使用與提示詞、來源核對    | 3 個可重跑提示詞         |
| W2       | ChatGPT／Claude／Gemini A/B 測試  | 同題測試比較表           |
| W3       | NotebookLM、CSV 資料分析、簡報    | 附來源的報告 1 份        |
| W4       | 最簡單自動化、權限與人工審核      | 可用假資料重跑的流程     |
| W5       | ModusToolbox 開發環境、UART、PWM  | 燒錄成功與串口 log       |
| W6       | 感測器資料蒐集、標記與資料品質    | 可追溯的虛構／自收資料集 |
| W7       | DEEPCRAFT Studio 訓練、評估與優化 | 模型與 confusion matrix  |
| W8       | 部署至板子、量測效能與 Demo       | 影片／程式／驗證表三件套 |

> **分享成果時怎麼說才有說服力？**
>
> 「我用［板子／工具］做了［任務］。用［資料量、測試條件］驗證，結果是［有證據的指標］。目前還有［限制］，下一步要改善［項目］。」
> 工程成果的價值在可重現和可量測，不在「我用 AI 做的」這句話。

## 3.5｜官方學習網址收藏：都放好了

*網頁、課程、價格與工具支援狀態可能更新；截至 2026-11-04 整理，使用前請再核對。*

**• 英飛凌 PSOC Edge AI 線上活動｜使用者推薦  
** [https://livestream.infineon.com/twpsoc_edg_ai_training_advance_1_1](https://livestream.infineon.com/twpsoc_edg_ai_training_advance_1_1)

**• Infineon Academy｜官方課程首頁  
** [https://training.infineon.com/](https://training.infineon.com/)

**• Infineon ModusToolbox 訓練／官方範例入口  
** [https://github.com/Infineon/training-modustoolbox](https://github.com/Infineon/training-modustoolbox)

**• PSOC 6 Module 01：UART／PWM 基礎  
** [https://training.infineon.com/video/c26c45ba-bcb1-4d8d-83be-c4f5b6271cf3](https://training.infineon.com/video/c26c45ba-bcb1-4d8d-83be-c4f5b6271cf3)

**• Getting Started with PSOC Edge E84 生態系  
** [https://training.infineon.com/video/c7f4f0fc-a976-4c1a-9a19-4c6c41c6238b](https://training.infineon.com/video/c7f4f0fc-a976-4c1a-9a19-4c6c41c6238b)

**• Edge AI / Machine Learning 入門  
** [https://training.infineon.com/video/c4624c6a-c230-45da-8d25-f66e8f100e8a](https://training.infineon.com/video/c4624c6a-c230-45da-8d25-f66e8f100e8a)

**• DEEPCRAFT Studio Part 1：入門  
** [https://training.infineon.com/video/66cf62fe-b4c1-408a-aeaa-d226c4d84028](https://training.infineon.com/video/66cf62fe-b4c1-408a-aeaa-d226c4d84028)

**• DEEPCRAFT Studio Accelerator 入門  
** [https://training.infineon.com/video/a598bcb8-4018-42d7-9619-ca2fa8cff97f](https://training.infineon.com/video/a598bcb8-4018-42d7-9619-ca2fa8cff97f)

**• DEEPCRAFT Studio Part 7：Computer Vision  
** [https://training.infineon.com/video/ba1befa4-83c5-4b64-b4cb-f3895ea326a8](https://training.infineon.com/video/ba1befa4-83c5-4b64-b4cb-f3895ea326a8)

**• Rock, Paper, Scissors 物件偵測展示  
** [https://training.infineon.com/video/1717d2e2-6bd8-47ed-acda-ac3a4a1790f6](https://training.infineon.com/video/1717d2e2-6bd8-47ed-acda-ac3a4a1790f6)

**• DEEPCRAFT Studio 官方產品頁  
** [https://www.infineon.com/design-resources/embedded-software/deepcraft-edge-ai-solutions/deepcraft-studio](https://www.infineon.com/design-resources/embedded-software/deepcraft-edge-ai-solutions/deepcraft-studio)

**• ModusToolbox AI Assistant｜2026/10/20 發表  
** [https://www.infineon.com/technology-news/2026/inftn202610-011](https://www.infineon.com/technology-news/2026/inftn202610-011)

**• PSOC 6 AI Kit 官方介紹／規格  
** [https://www.infineon.com/evaluation-board/CY8CKIT-062S2-AI](https://www.infineon.com/evaluation-board/CY8CKIT-062S2-AI)

**• PSOC Edge E84 AI Kit 官方介紹／規格  
** [https://www.infineon.com/product-information/kit_pse84_ai](https://www.infineon.com/product-information/kit_pse84_ai)

**• PSOC Edge E84 Evaluation Kit 規格  
** [https://www.infineon.com/product-information/kit_pse84_eval](https://www.infineon.com/product-information/kit_pse84_eval)

**• Infineon PSOC Edge 官方文件中心  
** [https://documentation.infineon.com/psocedge/](https://documentation.infineon.com/psocedge/)

**• OpenAI Academy｜AI Foundations  
** [https://academy.openai.com/public/courses/ai-foundations-dnq5w](https://academy.openai.com/public/courses/ai-foundations-dnq5w)

**• Claude Academy｜新手課程與教材  
** [https://academy.claude.com/collections/claude-for-you](https://academy.claude.com/collections/claude-for-you)

**• Grow with Google｜台灣 AI Essentials  
** [https://grow.google/intl/zh-TW_tw/ai-essentials/](https://grow.google/intl/zh-TW_tw/ai-essentials/)

**• Grow with Google｜AI Professional Certificate  
** [https://grow.google/intl/zh-TW_tw/ai-professional/](https://grow.google/intl/zh-TW_tw/ai-professional/)

**• 台灣 DigiKey｜PSOC 6 AI Kit 查價入口  
** [https://www.digikey.tw/zh/products/detail/infineon-technologies/CY8CKIT-062S2-AI/24372080](https://www.digikey.tw/zh/products/detail/infineon-technologies/CY8CKIT-062S2-AI/24372080)

**• 台灣 element14｜PSOC Edge Kits 查價  
** [https://tw.element14.com/en-TW/c/embedded-computers-education-maker-boards/arm/embedded-development-kits-arm?silicon-family-name=psoc-edge](https://tw.element14.com/en-TW/c/embedded-computers-education-maker-boards/arm/embedded-development-kits-arm?silicon-family-name=psoc-edge)

> **這份大禮包的終極挑戰**
>
> 一、把同一個工作問題交給兩款 AI，找到可驗證的最佳答案。
> 二、從英飛凌／新唐任選一條官方課程，完成第一次 UART／PWM 或感測器實驗。
> 三、如果真的要做 Edge AI，再完成一次「資料→模型→板上推論→量測」。
> 做到這三件事，你就不是只知道 AI 名稱，而是真的能拿 AI 解決問題。
