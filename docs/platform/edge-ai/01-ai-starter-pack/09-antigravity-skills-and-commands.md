# Part 7｜Antigravity Skill 與實戰斜線指令指南

> **寫在前面**：用 AI Coding IDE 寫大型專案或韌體時，最怕兩件事：  
> 1. **每次開新對話都要重複交代專案規範**（例如「不要改第三方資料夾」、「修改後要同步兩個目錄」、「要更新 CHANGELOG」）。  
> 2. **任務太複雜時，AI 直接亂改一通，或對話太長忘記前面講過什麼**。  
> 本章整理 Google Antigravity IDE 的 **Skill 客製化系統** 與 **常用斜線指令（Slash Commands）**，讓 AI 真正變成懂你專案規矩的資深工程師。

---

## 7.1 什麼是 Skill？跟 Rules / Plugin 有何不同？

在 Antigravity 中，不同客製化機制各司其職：

| 類型 | 設定檔位置 | 載入時機 | 最適合用途 |
| --- | --- | --- | --- |
| **Rules（規則）** | `GEMINI.md`、`AGENTS.md`、`.agents/rules/*.md` | 常駐或依條件觸發 | 強制規範編碼風格、禁止動某目錄、語言與格式要求 |
| **Skills（技能）** | `.agents/skills/<name>/SKILL.md` | **漸進式按需載入** | 教 AI 執行多步驟 SOP、工具鏈流程、安全檢查與建置驗證 |
| **Plugins（外掛）** | `plugins/<name>/plugin.json` | 套件化啟用／停用 | 把多個 Skills、Rules、MCP Server 打包分享 |
| **Hooks（掛鉤）** | `hooks.json` | 生命週期事件觸發 | 在工具執行前後自動跑腳本檢查 |
| **MCP Servers** | `mcp_config.json` | 工具整合 | 讓 AI 連上外部資料庫、瀏覽器或自訂工具 |

### 為什麼要用 Skill？（Progressive Disclosure 漸進式載入）
- **不浪費 Context Window**：平常系統只會載入所有 Skill 的 `name` 與 `description`（幾行字而已）。
- **需要時才讀完整 SOP**：只有當你的提問剛好符合某個 Skill 的用途，或你直接點名使用時，Agent 才會去讀取該 Skill 的 `SKILL.md` 並照步驟執行。
- **優先順序（由高到低）**：
  1. **專案工作區**：`.agents/skills/`（可隨專案進 Git，全團隊共用）
  2. **宣告式設定**：工作區內的 `skills.json`
  3. **本機全域**：`~/.gemini/config/skills/`（個人所有專案通用）
  4. **內建 Built-in Skills**：Antigravity 原廠隨附的標準技能

---

## 7.2 必學的內建實用 Skills

不需額外安裝，你可以直接在對話中點名使用或讓 AI 自動觸發：

| Skill 名稱 | 核心能力 | 實用提問範例 |
| --- | --- | --- |
| **`generative_ui`** | 直接在對話中渲染互動式 HTML 小工具、圖表、計算機或流程圖 | 「幫我用 `generative_ui` 做一個互動式計算機／流程圖」 |
| **`run-workflow`** | 用 Python 腳本同時派出多個子代理並行掃描不同目錄／檔案，最後自動彙整 | 「用 `run-workflow` 同時檢查所有子目錄的記憶體安全」 |
| **`automation`** | 設計並建立背景定時任務（支援 Cron 排程或單次計時器） | 「幫我設定每天早上 9 點自動整理專案待辦」 |
| **`agy-customizations`** | 查詢 Rules / Skills / Hooks / MCP 的寫法與載入順序 | 「幫我建立一個符合這個專案規範的 Skill」 |
| **`antigravity-guide`** | 查詢 Antigravity IDE、CLI (`agy`)、快速鍵與官方功能導覽 | 「Antigravity IDE 有哪些快速鍵和編輯器整合功能？」 |
| **`migrate-agent-settings`** | 把 Cursor、Claude Code、Codex 或 Gemini CLI 的設定一鍵遷移過來 | 「幫我把 `.cursorrules` 跟原本的設定遷移成 Antigravity Plugin」 |

![Antigravity 必學內建 Skills 實戰示範](/edge-ai/ai-starter-pack/skill_demo.gif)

---

## 7.3 實戰斜線指令（Slash Commands）速查表

斜線指令是**由使用者在輸入框主動輸入**的快捷指令，用來控制 Agent 的工作節奏與思考深度：

### 1. 規劃與對齊類（動手寫碼前必用）
* **`/plan`**：遇到跨模組或複雜修改時，先讓 Agent 產出完整步驟計畫並等待你確認，避免邊寫邊改偏。
* **`/grill-me`**：讓 AI 用「互動式面談」反覆追問需求細節與邊界條件，在開工前先把設計決策一次對齊。

### 2. 長任務與深度思考類
* **`/goal`**：適合長時間（例如過夜）或目標明確的重型任務，要求 Agent 更徹底執行、直到目標完全達成才停止。
* **`/boost`**：面對棘手 Bug、架構選型或效能瓶頸時，啟用深度思考、多角度策略規劃與嚴謹驗證。
* **`/teamwork`**：大型任務需要多個自主代理平行分工、彼此協作時啟動。
* **`/swarm`**：啟動協調者與多個擁有獨立工作區（`share`/`branch`）的 Worker，透過共享訊息板自動派工、接力回報與合流審查。

### 3. 上下文、自動化與特殊能力類
* **`/compact`**：對話進行很久、Context 快塞滿時，主動壓縮並摘要目前上下文，釋放空間並保持專注。
* **`/browser`**：需要 AI 操作真實瀏覽器、測試網頁 UI 或登入後動態頁面時使用。
* **`/schedule`**：設定單次計時器或週期性背景執行排程。
* **`/learn`**：當你剛剛糾正完 AI 的錯誤，或好不容易打通複雜的環境設定時，叫它把這套經驗持久化保存下來。

![Antigravity 實戰斜線指令全流程示範](/edge-ai/ai-starter-pack/slash_commands_demo.gif)

---

## 7.4 3 分鐘自訂專案專屬 Skill

只要在專案根目錄建立以下結構，Antigravity 就會自動探索並啟用：

```text
.agents/
└── skills/
    └── my-project-workflow/
        ├── SKILL.md          # 必填：YAML frontmatter + 執行步驟
        ├── scripts/          # 選填：輔助檢查或建置腳本
        └── references/       # 選填：較長的參考手冊（需要時才讀）
```

### `SKILL.md` 標準範本

```markdown
---
name: my-project-workflow
description: >-
  Describe what this skill does and when the agent should activate it.
  Example: "Use this skill when modifying firmware under app/ or verifying builds."
---

# My Project Workflow

## 1. Scope & Guardrails
- Only edit project-owned files; never modify vendor libraries under `third_party/`.

## 2. Implementation Steps
1. Check shared headers and keep duplicate targets in sync.
2. Enforce NULL, bounds, and integer-overflow checks on all buffer operations.

## 3. Verification & Logging
- Run the project build command and report exact results (if toolchain is missing, state it clearly).
- Record notable fixes in `CHANGELOG.md`.
```

> 💡 **寫出好用 Skill 的三個小技巧**：
> 1. **`description` 寫清楚「何時觸發」**：Agent 就是靠這段描述決定要不要自動載入這個 Skill。
> 2. **把長文件拆進 `references/`**：`SKILL.md` 保持精簡條列式，太長的手冊放 `references/` 再用相對路徑連結。
> 3. **一定要寫「驗證步驟」**：明確告訴 Agent 做完後要跑什麼測試、比對什麼雜湊或更新哪份 Log，才不會做完就草草收工。

