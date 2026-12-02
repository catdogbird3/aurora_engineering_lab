# Part 2｜AI Coding IDE 開發實戰

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`5pAVz4sMSVa-NTyBIhOn1A`）。
:::

## 2.1｜AI Coding IDE 是什麼？先認清三種工作模式

AI 不只會在聊天室吐程式碼：現在可以讀你的專案、修改本機檔案、跑編譯與測試。

> **先看這個！「在本機寫 Code」≠「本機離線 AI」**
>
> A. 本機編輯器＋雲端模型：檔案留在電腦編輯，但程式片段／提示可能送到供應商服務。 B. 本機 IDE＋AI Agent：Agent 在本機讀檔、建立與修改檔案、呼叫終端機；模型仍可能在雲端。 C. 本機 IDE＋本機模型：例如 VS Code／Continue＋Ollama；模型推論也在自己的電腦跑，才能真正離線（但仍要檢查外掛遙測與連線）。

### 五種能力，從「幫忙打字」到「幫忙交付」

| **能力層級**         | **你會看到什麼**                  | **最適合做什麼**           |
|----------------------|-----------------------------------|----------------------------|
| ① 自動補全           | 輸入半行，AI 建議下一行或整個函式 | 重複程式碼、常用語法       |
| ② Chat／Explain      | 選取函式→詢問邏輯、錯誤與效能     | 讀陌生專案、理解 SDK       |
| ③ Inline Edit        | 圈選一段程式，直接改寫並顯示 diff | 單檔重構、命名改善         |
| ④ Agent／工具呼叫    | 跨檔案改寫、建立測試、跑本機命令  | 功能開發、修 bug、專案維護 |
| ⑤ 多 Agent／規格驅動 | 先拆需求與計畫，再依任務分工執行  | 大型功能、規格／設計／驗收 |

**推薦第一站：VS Code＋GitHub Copilot（習慣 VS Code 者），或 Cursor（希望開箱即用且重度 AI 編碼者）。不要一開始同時付費訂閱五個工具。**

### 選用決策：你想要哪種體驗？

- 完全新手：VS Code＋Copilot，先練「解釋、產生單元測試、review diff」。

- 想整包交辦功能／修 bug：Cursor、Codex、Claude Code 或 Cline，先從小型個人專案開始。

- 偏好 Google 生態：Antigravity IDE／CLI，留意權限與任務執行環境。

- 喜歡 JetBrains IDE：AI Assistant／Junie；偏好需求文件與規格先行：Kiro。

- 公司限制上傳原始碼：評估 VS Code／Continue＋Ollama、本機模型；仍須遵守內部政策。

## 2.2｜各家 AI 編碼工具比較｜特色與適用情境

截至 2026-11-04，以下以官方文件為基礎；功能、計費、支援 IDE 與資格可能變更。

| **工具／廠商**                               | **類型／本機編碼能力**                             | **特色與推薦**                                     |
|----------------------------------------------|----------------------------------------------------|----------------------------------------------------|
| VS Code + GitHub Copilot｜Microsoft／GitHub  | 編輯器＋AI 整合；可改本機專案、執行工具／測試      | 上手容易、整合 Git／除錯器；適合初學者與企業工程師 |
| Cursor｜Anysphere                            | 獨立 AI 編輯器；Agent 跨檔修改、終端操作           | 直接用自然語言改專案；適合快速原型與重構           |
| OpenAI Codex｜OpenAI                         | CLI＋VS Code 等 IDE 擴充；對本機 repo 讀／寫／測試 | 適合跨檔修 bug、Code Review、測試與自動化          |
| Claude Code｜Anthropic                       | 終端機＋IDE；理解 repo、編輯檔案、呼叫本機命令     | 適合規劃重構、追蹤 bug、理解大型程式碼             |
| Google Antigravity｜Google                   | 獨立 IDE／CLI／擴充；Agent 編寫、測試與任務工作流  | Google 生態與多 Agent 工作流；2026 個人路線重點    |
| Devin Desktop（原 Windsurf 路線）｜Cognition | AI IDE＋Devin Local；支援本機編輯器操作            | 整合智能編輯、任務代理；舊 Cascade 教學需辨識版本  |
| Kiro｜AWS                                    | 基於 VS Code 的 AI IDE，規格→設計→任務→實作        | 需要可追溯需求的團隊／中大型專案                   |
| JetBrains AI Assistant / Junie｜JetBrains    | JetBrains IDE 的 AI Chat／補全及 Agent             | IntelliJ／PyCharm／WebStorm 使用者、原 IDE 不想換  |
| Cline｜開源社群                              | IDE 擴充＋CLI；可切換模型供應商                    | 想控管每一步工具呼叫、BYOK、開源擴充               |
| Continue｜開源                               | VS Code／JetBrains 外掛；雲端與本機模型皆可        | 偏好自訂模型／Ollama／私有環境開發                 |

> **不要混淆名稱**
>
> Cursor／Kiro／Antigravity 是 IDE；Copilot／Continue／Cline 是編輯器內整合；Claude Code／Codex 偏向 Coding Agent（也有 IDE 擴充）；Ollama 是「模型執行環境」，不是 IDE。

## 2.3｜從零開始：30 分鐘讓 AI 修改本機程式

只需要電腦、Python、VS Code（或 Cursor）、一個可用的 AI 編碼工具；完全不需要開發板。

### Step 1｜安裝與建立乾淨的練習資料夾

1\. 安裝 VS Code（code.visualstudio.com）與 Python（python.org），並安裝 Git（git-scm.com）；先用個人練習資料，不要丟公司專案。

2\. 在 VS Code 開啟資料夾 ai-ide-starter，選擇 Python 延伸模組與 GitHub Copilot，登入自己有權限使用的帳號（或改裝 Cursor）。

3\. 把本教材隨附「練習資料_品質異常.csv」放進專案資料夾；先在終端機執行 python --version（部分系統為 python3）。

4\. 執行 git init 建立本地版本控制；等第一次範例可執行後，再提交初始版本。

### Step 2｜第一個任務：叫 AI 寫本機 CSV 統計工具

> **直接貼進 AI Coding 工具的第一道指令**
>
> 這是個練習專案。請先閱讀目前的 CSV 欄位，先提出計畫，不要立刻改檔。接著新增 report.py：只使用 Python 標準函式庫 csv、collections、pathlib，讀取 UTF-8-SIG CSV，依「異常類別」計算案件數、依「狀態」計算案件數、依「供應商」加總「案件涉及數量」。需要檢查缺檔、缺欄與數值異常，不要連網。新增 test_report.py 以 unittest 測試。完成後列出實際修改檔案、執行方式和測試結果。

理想成果：資料夾內出現 report.py、test_report.py；AI 必須能解釋欄位如何統計。注意「案件數」和「涉及數量」是不同 KPI。

### Step 3｜先自己執行、確認數字再讓 Agent 加功能

```bash
python report.py 練習資料_品質異常.csv
python -m unittest -v
# 遇到錯誤時，將完整 traceback 回貼給 AI，請它定位與修正。
```

1\. 對照 CSV 手動抽查至少 5 筆：異常類別筆數是否正確？同供應商涉及數量是否有加總？

2\. 確認 unittest 顯示測試通過，不接受 AI 單靠文字宣稱「已測過」。

3\. 要求第二次任務：「新增 --output report.txt，且不能破壞既有輸出；先加測試再改程式」。

4\. 使用 Git 檢查 diff，逐行核對內容；確認後才 commit。

> **完成標準｜不是 AI 說完成就算完成**
>
> □ 檔案真的存在　□ 本機終端機可執行　□ 數字經人工抽查　□ 測試真實執行　□ Git diff 可閱讀　□ 無未授權上傳／安裝依賴

## 2.4｜真的想離線？Ollama＋Continue 本機模型實戰

先把「能使用本機資料夾」與「資料從未送雲端」分開看；企業導入前須確認資料流向與授權。

### A 路線｜最容易上手（需要網路的雲端模型）

- VS Code＋Copilot／Cursor：安裝 → 登入 → 開資料夾 → 問「解釋這個函式」→ 審核 diff。

- Codex CLI／Claude Code：在專案目錄執行 Agent；可讀寫本機 repo、呼叫工具，但一般設定下仍會請求雲端模型。

### B 路線｜離線模型：本機 Ollama＋Continue

1\. 先查硬體：8 GB RAM 可嘗試小模型，但通常建議 16 GB 起；GPU／記憶體越少，回覆越慢；模型大小不等於實際 RAM 峰值。

2\. 從 ollama.com/download 安裝 Ollama；第一次需下載模型，下載完成才能在沒有網路時推論。

3\. 依硬體選模型：低配先用 qwen2.5-coder:3b；16 GB RAM 左右可試 qwen2.5-coder:7b；進階模型可能需要更高記憶體。

4\. 在 VS Code 安裝 Continue，依官方 Ollama Guide 選擇 Local／Ollama 提供者，確認模型指向 localhost 而不是遠端 API。

5\. 斷網後執行「解釋目前的 Python 函式、不要修改」，確認仍能正常回覆；再測試單檔小修改及 diff。

```bash
# 開啟終端機，先測一個比較小的程式模型
ollama run qwen2.5-coder:3b
# 記憶體足夠再換成：
ollama run qwen2.5-coder:7b
# 列出已下載模型
ollama list
```

> **零雲端的安全界線**
>
> Ollama 若使用本機模型，推論可在本機；但「Ollama 也提供雲端模型」，不可只看到 Ollama 名稱就認定離線。 請確認 Continue／VS Code 指向本地 API（通常 localhost:11434）、禁用非必要雲端服務與同步、實測斷網可運作；公司電腦先遵守 IT 政策。

### 本機模型的限制與期待

- 小模型比較適合補全、寫簡單函式、閱讀幾個檔案；複雜跨專案重構與 Agent 工具使用不一定穩。

- 不能只看模型檔案大小：量化、context window、同時工作程序、GPU VRAM 都會影響效能。

- 遇到「Not Supported」：可能模型缺工具呼叫能力；先用 Chat／Edit 模式，不要硬開全自動 Agent。

## 2.5｜工程師專用：MCU／韌體程式如何用 AI 寫得安心？

AI 很適合輔助理解 BSP、重構狀態機、寫測試；但晶片暫存器與時序不能靠想像。

### 六種最值得交給 AI 的韌體任務

| **場景**        | **可以交辦的內容**                      | **人工必驗證**                |
|-----------------|-----------------------------------------|-------------------------------|
| 讀陌生 BSP／SDK | 整理初始化流程、呼叫關係、API 相依      | 晶片型號、官方 API 與板版次   |
| UART／CAN 協定  | 產生 parser、CRC、資料長度與溢位測試    | 封包規格、endianness、timeout |
| RTOS／ISR       | 檢查 race、critical section、queue 使用 | 優先權、ISR 安全 API、stack   |
| 效能與記憶體    | 尋找堆疊風險、額外複製與不必要 malloc   | RAM／Flash map、實測執行時間  |
| 移植 MCU 平台   | 比較 pinmux、clock、DMA、HAL 差異       | 原廠 datasheet、BSP 版本      |
| 測試自動化      | 建立 host-side unit test、mock HAL、CI  | 實機測試、時序／電氣測量      |

### Prompt F1｜請 AI 幫你 review UART Parser（C）

> **可直接複製的指令：先審查，再動程式**
>
> 你是資深嵌入式 C 程式碼審查者。請先閱讀我指定的 UART RX parser、protocol header 與單元測試。請檢查封包界限、長度溢位、buffer 越界、CRC、位元組序、timeout、ISR／main 共享資料與錯誤回復。先以「檔名：行號｜風險｜重現條件｜修法」列出問題，不要改程式。確認後只在指定檔案做最小修改，並新增 host-side 測試；不得修改晶片啟動碼、linker、燒錄設定。

### Prompt F2｜把一個複雜的 State Machine 說清楚

> **可直接複製的指令：狀態機流程圖＋轉移測試**
>
> 請根據目前 C 專案中的 enum、switch／case 與 callback，整理狀態、事件、轉移條件、entry／exit action，輸出 Mermaid stateDiagram-v2 與完整轉移表。標示不能從程式確認的推論；不許擅自假設硬體動作。最後針對正常、timeout、重入、掉電恢復、連續中斷列測試案例。

### Prompt F3｜讓 AI 幫你看編譯錯誤，而不是亂改設定

> **可直接複製的指令：針對 log 找根因**
>
> 我會貼「編譯器版本、MCU 料號、IDE／SDK 版本、build command、最早出錯的 30 行 log」。請從第一個可能的根因開始排查，逐項列出如何驗證。禁止未經確認更動 linker script、scatter file、startup、時脈設定及 memory map；任何建議改動都要說明風險和回退方式。

**真正的韌體驗收仍包括：編譯成功 → Host 單測 → 板上 smoke test → Logic Analyzer／示波器 → 功耗／時序／異常注入。AI 不能替代 datasheet、編譯器或實機量測。**

## 2.6｜AI Coding 工具怎麼選、怎麼避雷｜官方入口懶人包

最後附官方安裝／使用文件，避免影片版本過時；價格、免費額度、計費規則請以當天官網為準。

### 如果只能先裝一個，我會這樣分

| **你是誰**                      | **優先試用**                  | **理由**                         |
|---------------------------------|-------------------------------|----------------------------------|
| 零基礎，想讓 AI 在電腦寫 Python | VS Code＋Copilot，或 Cursor   | 最少切換工具；容易看 diff 與執行 |
| 常處理多檔案、熟悉 Terminal     | Codex CLI／Claude Code        | 可在既有 repo 工作、用測試驗證   |
| 喜歡規格化開發                  | Kiro                          | 需求、設計、任務分解可追溯       |
| 用 IntelliJ／PyCharm            | JetBrains AI Assistant／Junie | 延續既有 IDE、Debugger、專案結構 |
| 不方便使用雲端服務              | VS Code／Continue＋Ollama     | 可使用本機模型，須驗證資料不外送 |
| 想試不同供應商模型              | Cline／Continue               | 自己選模型與 API，注意 API 用量  |

> **五項安全底線｜尤其工程、品質與供應商資料**
>
> 1. 不傳公司原始碼、客戶資料、Token、密碼、硬體設計或未公開規格，除非公司明確批准。 2. 建立 Git checkpoint；AI 執行 install、delete、flash、git push、連線外部服務前先確認。 3. 看完整 diff，禁止默默修改 README、build config、linker／燒錄腳本。 4. 對 C／C++ 要人工查 UB、pointer／長度、thread／ISR 並以編譯器與實機驗證。 5. 使用量收費可能發生額外費用，確認預算上限、API key 權限與供應商隱私設定。

### 官方入口｜點擊網址可直接學習

**• VS Code AI／Agent 入門：**[https://code.visualstudio.com/docs/agents/overview](https://code.visualstudio.com/docs/agents/overview)

**• GitHub Copilot Agent Mode：**[https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-agent-mode](https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-agent-mode)

**• Cursor Agent 使用說明：**[https://docs.cursor.com/en/agent/overview](https://docs.cursor.com/en/agent/overview)

**• OpenAI Codex：IDE Extension：**[https://learn.chatgpt.com/docs/codex/ide](https://learn.chatgpt.com/docs/codex/ide)

**• OpenAI Codex：CLI：**[https://learn.chatgpt.com/docs/codex/cli](https://learn.chatgpt.com/docs/codex/cli)

**• Claude Code 官方教學：**[https://code.claude.com/docs/en/overview](https://code.claude.com/docs/en/overview)

**• Google Antigravity IDE／下載：**[https://antigravity.google/download](https://antigravity.google/download)

**• Devin Desktop 入門（原 Windsurf 系）：**[https://docs.devin.ai/desktop/getting-started](https://docs.devin.ai/desktop/getting-started)

**• AWS Kiro IDE 官方文件：**[https://kiro.dev/docs/ide/](https://kiro.dev/docs/ide/)

**• JetBrains AI Assistant：**[https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html](https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html)

**• Cline 官方安裝與介紹：**[https://cline.bot/](https://cline.bot/)

**• Continue ＋ Ollama 教學：**[https://docs.continue.dev/guides/ollama-guide](https://docs.continue.dev/guides/ollama-guide)

**• Ollama 官方安裝／下載：**[https://ollama.com/download](https://ollama.com/download)

**• Ollama Qwen2.5 Coder Model Library：**[https://ollama.com/library/qwen2.5-coder](https://ollama.com/library/qwen2.5-coder)

2026 年更新備註：Google 個人版 Gemini CLI／Code Assist 已於 2026-06-18 轉向 Antigravity；企業版路線可能不同。Roo Code 原擴充已於 2026-05-15 停止服務，不列為新手首選；Windsurf／Cascade 教學已轉向 Devin Desktop／Devin Local。

這份工具比較以 2026-11-04 可取得的官方頁面為主；選擇之前請重新確認平台支援、權限、功能和費率。

> **送給新手的第一個 AI Coding Challenge**
>
> Day 1：解釋程式。Day 2：做 CSV 統計。Day 3：加入單元測試。Day 4：增加命令參數。Day 5：定位 bug。Day 6：review diff 與重構。Day 7：寫 README 並錄影。
