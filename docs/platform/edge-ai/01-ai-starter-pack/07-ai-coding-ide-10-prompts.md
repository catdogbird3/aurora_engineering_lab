# AI Coding IDE｜10 組工程實戰提示詞

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`BYrArbRQS96kPrk3nVca7w`）。
:::

以下提示詞適用於 VS Code Copilot、Cursor、Claude Code、OpenAI Codex、Cline 等工具。以自己的專案作為輸入，請勿上傳公司機密。

1. **先理解 repo**：先只讀取目錄結構和 README，畫出主模組依存表；列出 build、test 命令；不知道的地方要標記，不要改檔案。
2. **最小範圍改 Bug**：請先找出重現步驟和根因、附上來源行號；提出修補計畫，不要動無關檔案；修改後跑最小測試。
3. **生成測試**：以現有行為為基準新增正向、邊界與錯誤路徑的測試；先不改原始程式碼；回報覆蓋缺口。
4. **單一函式重構**：只重構目前選取函式，保留介面和行為，列出可能改變的語意與需人工驗收的項目。
5. **CSV 報表**：讀取欄位後用 Python 標準庫計算分組件數與總量，處理 UTF-8-BOM、缺檔、缺欄、無效值；附 unittest。
6. **API 介接**：先閱讀官方 API 文件／現有呼叫程式，列出認證方式、逾時、重試、rate limit、token 儲存與錯誤處理；不要把 key 寫死。
7. **UART Parser Review**：檢查封包長度、越界、CRC、endian、ISR 共用資料與 timeout；先列風險，不要擅改 HAL／startup。
8. **RTOS Race Check**：找出 ISR/task 共享變數、mutex/queue 的使用，說明可能 race 與重現方式；以官方 API 為準。
9. **耗時／記憶體評估**：查找配置、複製、heap/stack 熱點；區分靜態推斷與實測結果，提出 benchmark 腳本而不是猜毫秒。
10. **最後總驗收**：列出所有修改檔案、git diff 摘要、真實執行的 build/test 指令與結果、沒有執行的部分、剩餘風險與回退方式。

**送出前 Checklist**：本機測試跑過？diff 看過？機密資料沒有外傳？Git 有 checkpoint？硬體相關修改在實機測過？
