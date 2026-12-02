# AI 技術知識日報

精選日常可直接套用的 AI 工程工作流模式：

1. **先唯讀盤點，再動手修改**：使用 `Prompt 01` 先產生 `ARCHITECTURE.md` 草稿，確認系統邊界與風險後才進入開發。
2. **規則外顯化 (`AGENTS.md`)**：把 Coding Style、Build Rules、Debug Rules 與 Security 底線寫入專案根目錄。
3. **測試驅動 AI Debug**：先讓 AI 寫出可重現失敗的 Test Case（`BEFORE FIX`），再做最小修正並驗證通過（`AFTER FIX`）。
4. **限制迭代上限與退出條件**：在 Prompt 中明確要求「最多迭代五次，若仍失敗或需要硬體操作則停止並回報」。

