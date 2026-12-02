# 韌體開發技術筆記

這裡彙整在嵌入式與韌體專案中反覆出現的核心工程實務，方便後續搭配 AI Coding Agent 使用：

- **狀態機防呆設計**：所有外部事件 Callback（如斷線、逾時、錯誤）都應明確定義狀態轉移與退避策略。
- **Build Script 可觀測性**：使用 `set -euo pipefail` 搭配 `tee logs/build.log`，避免管線後面成功而遮蔽編譯錯誤的 Exit Code。
- **Mock Test 與實機界線**：Host 端單元測試能快速驗證狀態邏輯，但 RF、中斷時序、DMA 與硬體暫存器行為仍必須透過實機驗證。
- **版本與交付紀錄**：每次產出 `firmware.bin` 應同時附帶 `.sha256`、`build.log`、`test_report.txt` 與 `version.txt`。

> 延伸閱讀：[DEMO 3：Wi-Fi Driver 自動 Debug](/courses/firmware-ai-workflow/02-wifi-debug-test)

