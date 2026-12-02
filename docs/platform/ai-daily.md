# AI 技術知識日報

## 2026-12-02｜漸進式訓練、串流語音與機器人端 AI

### 今天最值得注意的重點

今天最值得注意的兩點：第一，InfiX-V1 把『逐步長大』做成大模型訓練策略，核心價值是降低固定大模型從頭訓練的浪費，但其約 100 萬美元成本與 8 倍 compute efficiency 仍屬作者／廠商主張。第二，GR00T 2 Turbo 公開了 Jetson Thor 上 124 ms／prediction 的機器人端數字；這比只報桌機 GPU benchmark 更有工程價值，但仍不是整體控制迴路延遲。

今天 5 則均在 2026/12/01 發布或更新，且主題與昨天的 OpenAI 淘汰清單、GenAV、ZEGO、llama.cpp GCN 稀疏注意力及 OpenHands 安全更新不同。

### 1. InfiX-V1：模型不必從第一步就用完整尺寸訓練

**發生什麼**： InfiX 於 12/1 公開 InfiX-V1-base：209.6B 總參數、每 token 啟用 14.4B、預訓練 13.36T tokens，採 MIT 授權。它的 PACE（Progressive Adaptive Cognitive Expansion）不是固定模型尺寸一路訓練，而是隨學習進度逐步加寬、加深模型，同時提高資料難度與多樣性。

**核心原理與作者證據**： PACE 由 InfiGrow、InfiCoScale、InfiEPFlow 三部分組成。InfiEPFlow 依網路拓樸與 expert 負載動態配置副本；作者報告相對 force balancing，整體訓練效率提升 8%。模型使用 3 層 sliding-window attention（window 512）搭配 1 層 full attention 的混合區塊，降低長上下文成本。作者並宣稱約 8 倍 intelligence-per-compute、訓練算力成本約 100 萬美元；這兩項屬廠商／作者口徑，尚非第三方審計。

**限制與適用條件**： 目前可下載的是 base checkpoint，不是一般聊天即可用的 instruction model；Preview 的多項結果是作者評測。官方參考部署為 NVIDIA H800 或 B300 等資料中心 GPU。209B 總參數即使只有 14B active，也不代表模型只需存 14B 權重，因此不適合 MCU、DSP 或一般手機 NPU。

**實際可怎麼用**： 對產品團隊真正值得借鏡的是「循序擴大模型與資料難度」：訓練自家小模型時，可先用容易、乾淨資料建立基本能力，偵測 loss 改善趨緩後再擴容量與導入難例，而不是從頭承擔最大模型成本。

**來源**：

InfiX 技術報告，2026/12/01

[https://infix.io/research/InfiX-V1](https://infix.io/research/InfiX-V1)

InfiX-V1-base 模型卡，2026/12/01

[https://huggingface.co/InfiX-ai/InfiX-V1-base](https://huggingface.co/InfiX-ai/InfiX-V1-base)

### 2. NVIDIA GR00T 2：世界—動作模型開始提供真正的機器人端延遲

**發生什麼**： NVIDIA 在 12/1 公告 GR00T 2 的進一步開放計畫。模型把未來影像與 robot action 一起去噪生成：不是只預測「下一個動作」，還預測動作後世界應該如何變化，再用各機器人的小型 head 映射到不同機體。

**作者證據**： GR00T 2 以 402,730 小時第一人稱人類影片、10,184 小時手持 UMI 示範與 23,500 小時 robot teleoperation 預訓練。在 50 個目標機器人未見任務上，作者報告 zero-shot 平均成功率 40%；每任務 1 個示範為 71%，5 個示範為 95%，後者使用單張 RTX 5090 約 30 分鐘 LoRA fine-tune。更接近 Edge 的 GR00T 2 Turbo 在 Unitree G1 內建 Jetson Thor 上每次預測 124 ms；清桌任務成功率 93%，爆米花盛裝為 48/48。

**限制**： 這些結果來自 NVIDIA 的特定機器人、相機、控制器與任務；早期存取、完整程式碼與權重可用性仍依發布進度。124 ms 是單次 prediction，不等於感測、規劃、控制與安全檢查的整體閉迴路延遲；Jetson Thor 也不是 MCU 級平台。

**實際可怎麼用**： 韌體／系統工程師可把 124 ms 當作上層 policy 的時間預算起點，再另外量相機擷取、前處理、motor command、急停與 watchdog。若控制迴路需要 100 Hz，這類模型不應直接取代低階控制器，而應放在較慢的技能規劃層。

**來源**：

NVIDIA GR00T 2 技術頁／白皮書，2026/12/01 更新

[https://research.nvidia.com/labs/gear/gr00t-2/](https://research.nvidia.com/labs/gear/gr00t-2/)

NVIDIA Newsroom，2026/12/01

[https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries](https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries)

### 3. Seed TTS 3.0：文字可增量送入、音訊同步流出

**發生什麼**： 火山引擎更新 Doubao-Seed-TTS 3.0 文件，支援 100 多種語言與方言、跨語種合成、情緒／說話方式標籤，以及 HTTP 單向串流與 WebSocket 雙向串流。雙向介面可逐段送入文字，並行接收 base64 音訊；也提供 voice clone 與以文字或角色圖片設計音色的接口。

**核心原理與證據**： 對即時助理最有價值的不是「聲音更像人」這種主觀宣稱，而是 API 的 streaming-input 語意：init 後可連續送 text、flush、close，服務端回 ready、audio、final。文件範例使用 24 kHz、64 kbps MP3，並可開啟逐字字幕。官方目前未在這些公開文件中提供首包延遲、real-time factor、測試硬體或獨立 MOS，因此不能宣稱已達特定即時性能。

**限制與適用條件**： 這是雲端付費 API，不是可下載模型；網路抖動、區域可用性、個資、語音授權與費用都要另外評估。聲音復刻最短錄音條件不等於在噪音、混響與遠場下仍能穩定；產品上也需防止未授權仿聲。

**實際可怎麼用**： 語音裝置可採『本機 VAD／喚醒詞＋雲端 TTS』：MCU 或 DSP 先處理麥克風與連線狀態，Linux／手機端維持 WebSocket、緩衝 audio chunk。評測時記錄 TTFA（time to first audio）、中斷恢復、jitter buffer、錯字重送與網路斷線降級，而不只聽感。

**來源**：

火山引擎 Seed TTS 3.0 概覽，2026/12/01–12/02 更新

[https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-intro?lang=en](https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-intro?lang=en)

WebSocket 串流規格，2026/12/01–12/02 更新

[https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-websocket?lang=en](https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-websocket?lang=en)

### 4. Amazon Ergo：1.1T 總參數的開放權重 Agent 模型，但不是 Edge 模型

**發生什麼**： Amazon FMR 於 12/1 釋出 Ergo：MoE 架構、1.1T 總參數、每 token 啟用 55B、1M context、128K 最大輸出。權重採 Amazon Ergo Open-Weights License，可執行、微調、修改、重分發及商用，但需遵守 acceptable-use policy；因此應稱『開放權重』，不宜直接等同 OSI 定義的開源軟體。

**證據**： 模型卡列出 DeepSWE 74.2、FrontierSWE v2 31.5、Terminal-Bench 4.0 46.2；其中多數為 Amazon 自行跑分，標 † 的才是獨立公開 leaderboard。Bedrock 宣稱超過 400 output tokens/s，但未在模型卡列出等價自架硬體。MXFP4 下載量約 626 GB，MXFP8 約 1.17 TB，BF16 約 2.22 TB。

**限制**： Ergo 為 text-only、固定 reasoning effort；Amazon 明確表示它在最強閉源模型後方，簡單任務也可能消耗較多 reasoning tokens。626 GB 權重已排除一般 Edge 裝置；即使 active 只有 55B，router 仍可能在不同 token 選到不同 experts，整套權重通常仍要可存取。

**實際可怎麼用**： 適合多 GPU 伺服器或 Bedrock 上的程式代理研究。導入前應用自家 repo 測試『能否建置、測試是否通過、diff 大小、危險命令攔截、憑證隔離』；Agent 能跑 shell，安全沙箱與人工核准比單一 benchmark 更重要。

**來源**：

Amazon Ergo 模型卡，2026/12/01

[https://huggingface.co/Amazon-FMR/Ergo](https://huggingface.co/Amazon-FMR/Ergo)

Amazon 發布說明，2026/12/01

[https://www.aboutamazon.com/amazon-ergo](https://www.aboutamazon.com/amazon-ergo)

### 5. Step 5：Agent 模型開始把『少用 token』列為一級指標

**發生什麼**： StepFun 於 12/1 正式推出 Step 5 API，主打 agentic work、程式開發與更高 token 效率。這次值得看的不是單純分數上升，而是把完成任務所需的 output tokens 與 API cost 一起報告。

**廠商證據**： 官方報告 Terminal-Bench 4.1 成功率由 Preview 的 33.8% 升至 44.4%，每題輸出 token 減少 63%，平均 API 成本由 8.69 美元降至 5.30 美元；DeepSWE 為 74.8% 對 62.0%，output tokens 減少 45%。這些為 StepFun 的同廠比較；不同頁面可能採不同快照、reasoning 設定與評測日期，仍需第三方重跑。

**限制與適用條件**： 目前是雲端 API；官方表示權重之後才會提供。Agent benchmark 不等於你的韌體專案：C/C++、交叉編譯、硬體 register、私有 SDK 與 HIL 測試都可能落在分布外。Token 變少也可能來自更短的推理或輸出，需確認沒有犧牲可稽核性。

**實際可怎麼用**： 用同一組 firmware issue 比較舊／新模型，固定工具權限與成功定義，同時記錄 pass rate、output tokens、wall time、API cost、編譯／單元測試結果。若只看 token 單價，會忽略模型是否需要更多重試。

**來源**：

StepFun Step 5 官方發布，2026/12/01

[https://www.stepfun.com/step-5](https://www.stepfun.com/step-5)

StepFun 開放平台，2026/12/01

[https://platform.stepfun.com/](https://platform.stepfun.com/)

### 每日一個知識點：MoE 的「總參數」與「啟用參數」差在哪裡？

Mixture of Experts（MoE）把部分前饋網路拆成很多 experts，再由 router 對每個 token 只選少數 experts。總參數（total parameters）決定模型要儲存多少權重；啟用參數（active parameters）比較接近每個 token 實際參與計算的規模。

例如 InfiX-V1 有 209.6B 總參數，但每 token 啟用 14.4B。這不代表只需存 14.4B：下一個 token 可能被路由到不同 expert，所以完整 experts 仍要在 GPU、主記憶體或高速儲存中可取用。MoE 可以減少每 token 計算量，卻不會自動解決容量、頻寬、expert communication 與載入延遲。

### 5–10 分鐘小操作：用紙筆判斷 MoE 是否可能放進裝置

**必要條件**： 計算機即可，不需下載模型或付費服務。

以 InfiX-V1 的 209.6B total、14.4B active 為例，先用理想化 INT4 估算：完整權重約為 209.6B × 4/8 = 104.8 GB；每 token 啟用的權重理想下限約為 14.4B × 4/8 = 7.2 GB。實際還要加量化 scales、embedding、router、KV cache、runtime workspace 與暫存。

**思考題**： 若板子只有 16 GB RAM，即使『active weights』看似可能接近 7.2 GB，為什麼模型仍不能直接放入？若改用 SSD 串流 experts，下一個瓶頸會是容量、頻寬、延遲還是功耗？

以上效能與成本數字均保留來源的比較基準與硬體條件；未提供者已明確標示，工程建議為依公開資料所作推論，正式產品仍須在目標硬體與資料上重測。

---

精選日常可直接套用的 AI 工程工作流模式：

1. **先唯讀盤點，再動手修改**：使用 `Prompt 01` 先產生 `ARCHITECTURE.md` 草稿，確認系統邊界與風險後才進入開發。
2. **規則外顯化 (`AGENTS.md`)**：把 Coding Style、Build Rules、Debug Rules 與 Security 底線寫入專案根目錄。
3. **測試驅動 AI Debug**：先讓 AI 寫出可重現失敗的 Test Case（`BEFORE FIX`），再做最小修正並驗證通過（`AFTER FIX`）。
4. **限制迭代上限與退出條件**：在 Prompt 中明確要求「最多迭代五次，若仍失敗或需要硬體操作則停止並回報」。

