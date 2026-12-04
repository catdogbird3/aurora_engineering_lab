# Part 6｜免費高速 LLM／VLM 與雲端 RAG 實戰指南

> **寫在前面**：做 AI 小工具、個人知識庫 RAG 或 Side Project 時，大家最常問三個問題：  
> 1. **有沒有免費又秒回的開源模型 API？**  
> 2. **有沒有支援看圖片的 VLM（Vision-Language Model）？**  
> 3. **能不能給它一個網址，讓它自己進去搜尋內容？免費 Token 真的無上限嗎？**  
> 本章整理目前最適合工程師與新手的 **NT\$0 免費推論方案、VLM 支援度、連網讀網址機制與多引擎備援架構**。

---

## 6.1 先講結論：有沒有「完全不限 Token 又免費」的模型？

**實話是：只要是免費的「線上雲端 API」，全球沒有任何一家完全不限制 Token。**  
因為雲端 GPU／LPU 推論晶片都需要電力與算力成本，如果完全不設限，服務很快就會被自動化爬蟲與商業流量刷爆。

但實際開發時，我們有兩種方式可以做到「**體感上幾乎用不完**」或「**真正 0 上限**」：

1. **線上免費組合技（適合公開網站、RAG 客服、聊天機器人）**：  
   把 **Groq + Cerebras + Cloudflare Workers AI** 串進同一個轉發層（例如 Cloudflare Worker），任一家撞到限流（`HTTP 429`）就自動切換下一家，每日免費可用額度輕鬆突破 **百萬 Tokens**。
2. **本機自架開源模型（真正 100% Token 無上限）**：  
   用 **Ollama / LM Studio** 在自己的顯卡或 Mac 上跑開源模型，完全沒有 RPM／TPD 限制、也不用擔心隱私外洩；代價是需要自己的電腦開機算力。

---

## 6.2 五大免費／開源高速模型平台總比較表

| 平台方案 | 代表模型（開源／免費） | 推論速度 | 免費額度與重置規則 | 是否支援 VLM（看圖） | 是否支援讀網址／搜尋 | 最適合場景 |
| --- | --- | --- | --- | --- | --- | --- |
| **Groq Cloud** | `openai/gpt-oss-20b`、`openai/gpt-oss-120b`、`qwen/qwen3.8-27b`、`groq/compound` | **極快**（LPU 晶片，常 < 1 秒回應） | 免綁卡；依模型約 **30 RPM**、**1,000 RPD**、**8K–12K TPM**、**100K–200K TPD** | **有**（例如 `qwen/qwen3.8-27b` 支援圖片 URL 與 Base64） | **看模式**（一般模型不行；`groq/compound` 內建 `web_search` / `visit_website`） | 需要「秒回」體驗的 RAG 小助手、即時對話 |
| **Cerebras Inference** | Llama / Qwen / GPT-OSS 等開源系列 | **極快**（Wafer-Scale 專用晶片） | 免綁卡；每日 **1,000,000 Tokens（TPD）**，24 小時滾動補充，另有每分鐘 RPM/TPM 上限 | 視帳號開放模型而定（主力為高速純文字推論） | **無內建**（需由前端或 Worker 代抓網頁） | 需要大量免費 Token 的 RAG 摘要、長文整理 |
| **Cloudflare Workers AI** | `@cf/meta/llama-3.2-11b-vision-instruct`、Qwen / Llama 系列、`@cf/baai/bge-m3`（向量） | 快（邊緣節點直接執行） | 每日免費 **10,000 Neurons**（UTC `00:00` 重置），免外部 API Key | **有**（Llama 3.2 Vision 等多模態模型；首次需送 `{"prompt":"agree"}`） | **可自寫 Worker** 同機房直接 `fetch()` 網頁文字 | 不想再申請外部 Key、想把向量檢索＋生成全放 Cloudflare |
| **Google Gemini API** | Gemini Flash / Flash-Lite 系列 | 快（偶有尖峰忙碌 `503`） | 免費層依專案與模型動態配額（RPM / TPM / RPD），於 AI Studio 即時查看 | **強項**（原生支援圖片、影片影格、音訊多模態） | 支援 Google Search Grounding（視 API 參數與額度） | 圖文混排解析、截圖問答、長上下文（注意免費版資料可能用於改進模型） |
| **本機 Ollama / LM Studio** | `Qwen 2.5 (7B/14B)`、`Llama 3.1 8B`、`Qwen2.5-VL` / `LLaVA` | 依硬體（約 40–120 tokens/s） | **真正 100% 無限 Token、0 元** | **有**（可下載開源 VLM 模型離線跑圖） | 搭配本機腳本／MCP 工具即可抓取 | 公司內部敏感程式碼、大量批次文件處理、離線開發 |

> 💡 **查詢即時配額的小習慣**：各家免費方案的 RPM／TPD 會隨模型版本調整，建議直接到官方控制台查看帳號當下的即時數值：
> - Groq：`console.groq.com/settings/limits`
> - Google AI Studio：`aistudio.google.com/rate-limit`

---

## 6.3 VLM（視覺多模態）支援與實務踩雷點

很多新手把「純文字問答」接上後，下一步就會想做「**上傳開發板接線圖／示波器截圖／Error Log 畫面，讓 AI 幫忙看圖除錯**」。這時要特別注意三個 VLM 特性：

### 1. 圖片會佔用大量 Tokens（更容易先撞到 TPM / TPD）
- 在 **Groq** 或 **Gemini** 上，圖片並不是「只算 1 次請求」而已，系統會先把圖片切成視覺 Patch 並轉成大量 **Image Tokens**，併入你的 **TPM（每分鐘 Token）** 與 **TPD（每日 Token）** 計算。
- 就算你 1 分鐘只送 3 張圖片（沒超過 RPM），若圖片解析度過高，還是可能直接觸發 `HTTP 429`（超速）或 `HTTP 413`（單次 Payload 超過 TPM 上限）。
- **最佳實務**：送進 VLM 前，先在前端或腳本把圖片長邊縮放到 `1024px–1280px` 左右，省 Token 又加快推論。

### 2. 各平台 VLM 支援細節
- **Groq VLM**：例如 `qwen/qwen3.8-27b` 支援 OpenAI 相容格式傳入圖片（URL 或 Base64 Data URI），單次呼叫通常限制張數（例如最多 3～5 張）與單張大小（上限約 20 MB）。
- **Cloudflare Workers AI VLM**：支援 `@cf/meta/llama-3.2-11b-vision-instruct` 等模型。注意首次使用 Meta Llama Vision 系列前，必須先對該模型發送一次 `{"prompt": "agree"}` 完成授權條款同意。
- **本機 Ollama VLM**：若要分析不能上傳雲端的電路圖、內部 UI 截圖或量測波形，建議直接用 Ollama 載入 `qwen2.5vl` 或 `llava` 系列模型，完全離線零外洩。

---

## 6.4 進階問題：「把網址丟給 AI，它能自己點進去看嗎？」

### 1. 一般對話模型 → **不行**
如果你直接把一個 URL 丟給普通的純文字模型（如一般 Llama / Qwen 端點），模型**沒有瀏覽器或連網權限**，它無法讀取該網頁當下的真實內容（甚至可能根據舊知識瞎猜）。

### 2. 要讓 AI「真正讀懂網址內容」的兩種架構

#### 方案 A：使用內建工具的 Agent 模型（例如 Groq `Compound`）
- Groq 提供名為 **`Compound`**（如 `groq/compound`、`groq/compound-mini`）的 Agent 系統，內建 **`web_search`**（即時網頁搜尋）與 **`visit_website`**（開啟網頁讀取內容）工具。
- **限制**：免費配額通常比一般模型更嚴格；而且若目標網頁需要登入、或有 Cloudflare 防爬蟲／CAPTCHA 驗證，AI 一樣進不去。

#### 方案 B：由 Cloudflare Worker 先代抓網頁，再交給高速模型總結（最推薦）
如果你希望「**貼上公開技術文章網址 → 0.8 秒幫我總結重點**」，最穩的做法是：
1. 前端或 Worker 偵測輸入訊息中是否包含 `https://...`。
2. 由 **Cloudflare Worker** 先 `fetch()` 抓回該網頁 HTML（清除 `<script>` / `<style>` 標籤提取純文字，或轉成乾淨的 Markdown 片段，截取前 `4,000～8,000` 字）。
3. 把抓到的網頁文字塞進 Prompt，再交給 **Groq** 或 **Cerebras** 秒速總結。

> 🚀 **為什麼站內 RAG 不應該靠「現場爬網址」？**  
> 針對你自己的知識庫網站（例如本平台全站 **634+ 個知識塊**），現場讓 AI 去爬網址既慢又容易漏頁。正確做法是在 **Build 建置期** 就先把所有 Markdown 切塊索引成靜態檔案（如本平台的 `rag.data.ts`），訪客提問時前端在 `5ms` 內完成關鍵字與同義詞召回，再交給 Groq 統整回答，速度與準確度都遠勝即時爬蟲。

---

## 6.5 實戰推薦架構：如何打造 NT\$0 且永不掛點的 AI 系統？

在實際專案中，不要把雞蛋放在同一個籃子裡。以本平台右下角的 **Aurora 知識雲 RAG 小助手** 為例，最穩健的免費層架構如下：

1. **安全隔離層（Cloudflare Worker）**：  
   把 `GROQ_API_KEY`、`CEREBRAS_API_KEY` 加密存放在 Cloudflare Secrets 中，並透過 `Access-Control-Allow-Origin` 鎖定只允許自己的網域呼叫，絕不把 Key 暴露在前端程式碼。
2. **多引擎自動 Failover（自動備援）**：
   - **第一順位（速度優先）**：打 **Groq**（~0.6 秒秒回）。
   - **第二順位（大額度備援）**：若 Groq 回傳 `429`（額度滿）或 `503`（尖峰忙碌），Worker 自動改打 **Cerebras**（每日 100 萬免費 Token）或 **Cloudflare Workers AI**（`env.AI`）。
   - **最終兜底（純前端本地檢索）**：就算所有外部網路都中斷，前端仍保留純本地關鍵字＋中文 Bigram 檢索卡片，保證永遠找得到筆記。

<InteractiveChecklist
  storage-key="aurora-starter-free-rag-vlm"
  title="免費高速 AI / VLM 實作檢核清單"
  :items="[
    '已註冊 Groq Console 並取得 API Key（確認 console.groq.com/settings/limits 可用模型）',
    '已將 API Key 放入 Cloudflare Worker Secrets（絕不寫死在前端 JS/TS 中）',
    '已設定 CORS Access-Control-Allow-Origin 僅允許自己的網站網域',
    '若需處理圖片（VLM），已先壓縮圖片解析度並控管 TPM/TPD 消耗',
    '若需絕對零限制與隱私保護，已於本機安裝 Ollama 離線備援'
  ]"
/>

