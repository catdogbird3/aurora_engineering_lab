<script setup>
const prompt01 = `請先以唯讀方式分析目前專案，不要修改任何檔案。

找出專案架構、程式進入點、Wi-Fi Driver 初始化流程、連線狀態機、Build System、Toolchain、測試方式及可能的風險。

將結果整理成 ARCHITECTURE.md 的草稿，等待我確認後再寫入。`
</script>

# DEMO 1–2：ChatGPT、Codex 與 AGENTS.md

## 04｜DEMO 1：ChatGPT 與 Codex 的專業用法

### 先教他工具的分工

| 功能 | ChatGPT | Codex Agent |
| --- | --- | --- |
| 架構討論 | 適合 | 可以 |
| 技術分析 | 適合 | 可以 |
| 掃描專案 | 視檔案存取能力 | 適合 |
| 修改多個檔案 | 視工作環境 | 適合 |
| 執行 Terminal | 視工作環境 | 適合 |
| 自動編譯 | 視工作環境 | 適合 |
| 自動迭代 Debug | 視工作環境 | 適合 |

### 現場操作

開啟 VS Code，進入測試專案，啟動 Codex，**先不要讓 AI 修改程式**。

<PromptCard
  title="Prompt 01｜建立專案理解"
  badge="Read-Only Analysis"
  button-label="複製 Prompt"
  :prompt="prompt01"
/>

::: tip 教學重點
這個 DEMO 是要讓學員看到：AI 可以**先理解整個專案**（包含進入點、狀態機、Build System 與潛在風險），而不只是分析單一 Function。確認草稿無誤後，再寫入 `ARCHITECTURE.md`。
:::

### DEMO 1 操作畫面模擬（VS Code + Codex 唯讀分析）

![DEMO 1 VS Code 與 Codex 唯讀分析大型專案示意](/courses/firmware-ai-workflow/demo1_codex_readonly.gif)

---

## 05｜DEMO 2：建立 AI 專案規則 `AGENTS.md`

長期維護韌體專案時，不應該每次開新對話都重新向 AI 解釋開發規範。把 `AGENTS.md` 放在測試專案的根目錄，讓支援此規則檔的 Codex 在執行任務時自動參考。

```markdown
# Firmware Development Rules

## Coding Rules
- Follow the existing coding style.
- Do not modify public APIs without approval.
- Avoid unnecessary refactoring.
- Preserve hardware register settings.

## Build Rules
- Use the existing build script.
- Check the build exit code.
- Record all compiler errors.

## Debug Rules
- Reproduce the issue before modifying code.
- Add targeted debug logs when necessary.
- Identify the root cause.
- Apply the smallest possible fix.

## Validation
- Run existing tests.
- Add regression tests.
- Report tests that require real hardware.

## Security
- Do not upload proprietary source code.
- Do not access credentials or private keys.
- Do not deploy or flash without approval.
```

::: warning 為什麼這五個區塊缺一不可？
- **Coding Rules**：避免 AI 順手重構整個 Driver 或改壞硬體暫存器設定。
- **Build Rules**：強制使用既有 Build Script 與檢查 Exit Code，不讓 AI 自行繞過編譯設定。
- **Debug Rules**：規定「先重現、找 Root Cause、做最小修改」。
- **Validation**：明確區分單元測試與需要實機硬體才能測的項目。
- **Security**：守住公司原始碼、憑證與燒錄部署的資安邊界。
:::

### DEMO 2 操作畫面模擬（AGENTS.md 護欄測試）

![DEMO 2 AGENTS.md 專案規範與越權防護攔截示意](/courses/firmware-ai-workflow/demo2_agents_md.gif)

