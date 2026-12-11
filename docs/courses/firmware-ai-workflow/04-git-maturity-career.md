# DEMO 8 & 進階：Git、成熟度與履歷應用

## 11｜DEMO 8：Git 版本控制與緊急修復

針對已熟悉 Git 基本操作的工程師，不需重複講解基礎指令，而是直接演練如何搭配 AI 進行安全的 Hotfix：

```bash
git status
git switch -c hotfix/wifi-reconnect
```

AI 完成修改與測試後，人工先審查變更內容：

```bash
git diff
git diff --check
git status
```

人工確認無誤後才執行 Commit：

```bash
git add <reviewed-files>
git commit -m "Fix WiFi reconnect state transition"
```

### 定位回歸問題：`git bisect`

如果遇到同事先前改壞了程式，可以結合可重現的測試腳本使用 `git bisect`，快速找出引入 Bug 的 Commit。

::: danger 不可跨越的 Git 安全底線
- 不可讓 AI 直接修改正式分支（`main` / `master` / `release`）。
- 不可讓 AI 執行 `git push --force`。
- 不可讓 AI 自行發布量產版本或未經審核直接燒錄。
:::

### DEMO 8 操作畫面模擬（Hotfix 分支、Diff 審查與 git bisect）

![DEMO 8 Git Hotfix 分支保護與 git bisect 除錯示意](/courses/firmware-ai-workflow/demo8_git_hotfix.gif)

---

## 12｜進階：AI 自動化成熟度

<ArchitectureDiagram kind="maturity" />

| 等級 | 名稱 | 特徵 | 定位 |
| --- | --- | --- | --- |
| **Lv.1** | AI 問答助手 | 解釋語法、分析單一 Function | 基礎查詢 |
| **Lv.2** | AI Coding Assistant | 生成程式碼、協助修改 | 推測目前起點 |
| **Lv.3** | AI Coding Agent | 操作專案、Terminal、Build | 推測目前起點 |
| **Lv.4** | AI Debug Agent | 自動重現、修正、測試與迭代 | 課堂核心實作 |
| **Lv.5** | AI Engineering Workflow | 串接遠端環境、驗證、版本與交付 | **課程目標** |

多數已使用 AI 協助開發的工程師目前大約落在 **Level 2～3**，而這套實戰工作流的目標是帶團隊跨入 **Level 4～5**。

---

## 15｜如何轉化成履歷競爭力

若想在履歷或技術作品集中呈現專業的 AI 工程應用能力，當這套工作流實際在專案落地後，即可整理成具體實績：

::: tip 履歷項目範例（英文）
**AI-Assisted Firmware Engineering**
- Integrated AI coding agents into firmware development and debugging workflows.
- Established automated build and regression testing processes.
- Implemented remote firmware development and controlled artifact delivery.
- Applied AI-assisted root cause analysis and Git-based hotfix management.
:::

### 建議補充的量化指標

若能進一步統計並寫入以下量化數據，在面試時會更有說服力：

- **Debug 平均耗時縮短幅度**（例如重現與定位時間下降百分比）
- **自動化編譯一次通過率**
- **回歸測試覆蓋率提升**
- **遠端緊急修復與交付的人工操作時間節省**

