# Wi-Fi Driver 模擬除錯專案（教學備案）

本專案對應講義 **DEMO 1～DEMO 7**，刻意於 `src/wifi_driver.c` 的 `wifi_on_disconnected()` 留下狀態未切換的 Bug，供課堂現場演示：

1. 使用 `Prompt 01` 以唯讀方式產生架構分析。
2. 透過 `AGENTS.md` 約束 Codex 開發與資安規範。
3. 執行 `make test` 重現 `[FAIL] Reconnect after disconnect`。
4. 使用 `Prompt 02` 讓 AI 自主修復並驗證通過 `3 passed, 0 failed`。

## 執行指令

```bash
chmod +x build.sh
./build.sh
make test
```

