# Aurora Engineering Lab 平台技術工作流

**Aurora Engineering Lab** 是一套以 **Docs-as-Code** 為核心的工程知識與互動教學平台，結合 **VitePress (Vue 3)**、**SVG 視覺化元件**、**GitHub Actions CI/CD** 與 **AI Agent 自動化內容管線**，實現零維運成本、可版本控制且持續進化的線上講義系統。

<div class="aurora-kpi-grid">
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">靜態網站與互動框架</div>
    <div class="aurora-kpi-value">VitePress + Vue 3</div>
    <div class="aurora-kpi-sub">Markdown 內容與自訂互動元件無縫整合</div>
  </div>
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">自動化建置與發布</div>
    <div class="aurora-kpi-value">GitHub Actions</div>
    <div class="aurora-kpi-sub">Push 至 main 分支即自動編譯並發布 Pages</div>
  </div>
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">平台維運與託管成本</div>
    <div class="aurora-kpi-value">NT$0</div>
    <div class="aurora-kpi-sub">全靜態輸出 + HTTPS + 本機關鍵字搜尋</div>
  </div>
</div>

## 平台端到端技術工作流

<ArchitectureDiagram kind="platform-workflow" />

整個平台的運作分成四個明確階段，從內容與程式碼來源一路自動化到線上發布：

### 1. 內容撰寫與單一來源同步（Single Source of Truth）

- **純文字 Markdown 管理**：所有講義、技術筆記與研究週報皆保存在 `docs/` 目錄，天然支援 Git Diff、分支審查與版本回滾。
- **程式碼實作同步引用**：實戰範例專案獨立放在 `labs/wifi-driver-demo/`（含 `src/`、`tests/`、`Makefile`、`build.sh`、`AGENTS.md`），講義頁面透過 VitePress `<<<` 語法與 `::: code-group` 直接匯入，確保網頁呈現的程式碼永遠與可編譯專案一致。

### 2. 互動式前端渲染與本機搜尋

透過 `docs/.vitepress/theme/` 註冊 **13 個全域 Vue 3 互動元件／插件**，讓靜態網頁具備完整教學互動、RAG 知識檢索、資料視覺化與美術氛圍能力，同時完全零伺服器維運：

| 全域元件 / 插件 | 技術實作與用途 |
| --- | --- |
| `ArchitectureDiagram.vue` | 響應式純 SVG 系統架構圖表，使用 CSS 變數自動適配深色／淺色主題 |
| `PromptCard.vue` | 一鍵複製 Prompt 與工程訊息範本卡片，含即時狀態回饋 |
| `InteractiveChecklist.vue` | `0/N` 進度條與核取清單，透過瀏覽器 `localStorage` 持久化記錄進度 |
| `TestDemoCompare.vue` | 互動切換 `BEFORE FIX` / `AFTER FIX` 測試終端機輸出對比 |
| `MermaidDiagram.vue` | 動態載入 Mermaid.js 渲染架構流程與泳道圖，隨主題自動切換配色 |
| `DigestCalendar.vue` | 互動式月曆與期數跳轉器，支援 AI 日報／Edge AI 週報單期精選與全部展開模式 |
| `HomeInteractiveShowcase.vue` | 首頁 Bento 專區分類篩選標籤、隨機靈感筆記抽卡與即時課程進度同步卡 |
| `PortfolioShowcase.vue` | 互動式作品集呈現，支援動態 GIF 專案展示、學歷獎項與全螢幕 Lightbox |
| `ArticleCountBadge.vue` | 全自動篇數統計色塊插件，建置時即時掃描檔案夾並依領域配色渲染數量膠囊 |
| `AuroraBackdrop.vue` | Canvas 全站極光幕波動、飄雪粒子與雪山湖泊／銀喉長尾山雀視覺背景層 |
| `AuroraStarIntro.vue` | 聚星聚合進場粒子動畫（支援跨頁自動記憶與隨時手動重播） |
| `VisitorCounter.vue` | 左下角銀喉長尾山雀可愛浮動拜訪人數計數插件（串接 `Vercount` 計數與本機備援） |
| `RagAssistant.vue` | 右下角知識雲浮動 RAG 小助手，建置期自動切塊（`rag.data.ts`）並串接 **Cloudflare Worker + Groq Llama 3.3**（約 0.6s 秒回）跨筆記檢索作答，亦支援一鍵切換純本地極速檢索 |

另外透過 `docs/.vitepress/config.mts` 啟用 VitePress 內建 `local` 搜尋索引，並搭配建置期產生的 `rag.data.ts` 全站知識塊，使用者不需外接付費搜尋服務即可進行關鍵字與 AI 語意統整檢索。

### 3. Git Push 自動部署與邊緣 AI 代理（CI/CD + Serverless）

專案根目錄的 `.github/workflows/deploy.yml` 與 Cloudflare Worker 共同構成零成本線上架構：

1. 開發者或 AI Agent 將修改推入 `main` 分支（或手動觸發 `workflow_dispatch`）。
2. GitHub Actions 在 `ubuntu-latest` 環境中安裝 Node.js 22 並執行 `npm ci`。
3. `config.mts` 會依 `GITHUB_REPOSITORY` 環境變數自動推導 GitHub Pages 的 `base` 路徑，而本機預覽則維持 `/`。
4. 執行 `npm run docs:build`（同步執行 `sidebar-builder.mts`、`counts.data.ts` 與 `rag.data.ts`）輸出靜態檔案至 `docs/.vitepress/dist`，並透過 `actions/deploy-pages` 發布至 HTTPS 網站。
5. **Cloudflare Workers 安全轉發層（`aurora-rag-proxy`）**：將 `GROQ_API_KEY` 加密存放在 Cloudflare Secrets 中，並以 `Access-Control-Allow-Origin` 嚴格鎖定僅允許 `https://catdogbird3.github.io` 呼叫，自動依序嘗試 `llama-3.3-70b-versatile` 與可用開源模型。

### 4. AI 協作與自動化內容擴充

本平台刻意將版面配置與日常內容分離，讓 AI 可以安全參與維護：

- **一般內容更新**：只要修改或新增 `docs/platform/` 下的 Markdown（例如每日將 `## YYYY-MM-DD｜主題` 寫入 `docs/platform/ai-daily.md`），完全不需更動 `config.mts` 即可自動顯示右側目錄並上線。
- **外部自動化串接**：可搭配 Codex、n8n 或 Gmail + Google Apps Script 呼叫 GitHub REST API，將每日 AI 知識日報自動提交至 `main` 分支，觸發網站自動更新。

---

## 儲存庫技術結構一覽

```text
aurora_engineering_lab/
├── .github/workflows/deploy.yml       # GitHub Pages 自動建置與部署工作流
├── scripts/studio-server.mjs          # Aurora Content Studio 本機內容管理後台
├── docs/
│   ├── index.md                       # 平台首頁 (Hero + Bento 知識入口)
│   ├── public/logo.png                # 銀喉長尾山雀 × 極光站點 Logo 與 Favicon
│   ├── .vitepress/
│   │   ├── config.mts                 # 導覽列、側邊欄與全站搜尋設定
│   │   ├── sidebar-builder.mts        # 資料夾自動掃描與側邊欄產生器
│   │   └── theme/
│   │       ├── index.ts               # 13 個全域元件與極光插件註冊
│   │       ├── custom.css             # 淺色 / 深色主題色票與版面樣式
│   │       ├── counts.data.ts         # 建置期自動統計各領域文章篇數
│   │       ├── rag.data.ts            # 建置期全站 Markdown 知識切塊索引
│   │       └── components/            # Vue 3 互動元件、RAG 視窗與 SVG 圖表
│   ├── courses/firmware-ai-workflow/  # AI 實戰講義 Project 2：韌體自動化工作流 (01–16)
│   └── platform/                      # 本頁工作流、日報／週報、Projects 專案與領域筆記
│       └── projects/                  # Project 3（體感節奏遊戲）與 Project 4（A3C 強化學習）
└── labs/wifi-driver-demo/             # 獨立 C 語言除錯演練專案
```

## 本機開發、內容管理與部署指令

本平台採用資料夾自動掃描（`docs/.vitepress/sidebar-builder.mts`），並內建 **Aurora Content Studio** 本機網頁管理台，可直接透過介面**新增資料夾、移動文章、建立新文章並自動同步目錄與小箭頭**：

```powershell
# 啟動本機「資料夾與文章管理台」 (http://127.0.0.1:5174)
npm run studio

# 啟動本機即時預覽伺服器
npm run docs:dev

# 執行靜態建置與連結驗證
npm run docs:build
```

## 五大領域知識庫

1. **[🤖 AI 實戰講義](/platform/edge-ai/01-ai-starter-pack/)** <span class="aurora-badge">4 專案實戰</span> — 含 [Project 1 AI 新手大禮包](/platform/edge-ai/01-ai-starter-pack/)、[Project 2 AI 韌體除錯與自動化](/courses/firmware-ai-workflow/)、[Project 3 體感節奏遊戲](/platform/projects/hand-gesture-game/) 與 [Project 4 A3C 強化學習](/platform/projects/a3c-highway-rl/)
2. **[🔧 韌體與 BLE 藍牙工程](/platform/firmware-notes/)** <ArticleCountBadge domain="firmwareNotes" tone="mint" /> — MCU、RTOS、Zephyr、Bootloader 與 [BLE 藍牙／ANT+ 專區](/platform/firmware-notes/05-ble-and-ant/) <ArticleCountBadge domain="bleAndAnt" tone="mint" />
3. **[🎧 Edge AI 與 SELD 聲學定位](/platform/edge-ai/)** <ArticleCountBadge domain="edgeAi" tone="sky" /> — [AI 新手大禮包](/platform/edge-ai/01-ai-starter-pack/) <ArticleCountBadge domain="aiStarterPack" tone="amber" />、[SELD 音訊與聲學定位](/platform/edge-ai/02-audio-seld/) <ArticleCountBadge domain="audioSeld" tone="sky" />
4. **[🛠️ 開發環境與自動化案例](/platform/dev-tools/)** <ArticleCountBadge domain="devTools" tone="amber" /> — Docker、AWS IoT、C++/Python 與自動化實戰案例
5. **[🧩 演算法練功坊](/platform/algorithms/)** <ArticleCountBadge domain="algorithms" tone="violet" /> — LeetCode Day 1–12 題解筆記

## 獨立週報／日報與實戰作品

- **[🤖 AI 實戰講義（4 大專案統一入口）](/platform/edge-ai/01-ai-starter-pack/)** — 整合 **AI 新手大禮包**、**AI 韌體除錯與自動化**、**HandGestureGame 體感遊戲** 與 **A3C 高速公路強化學習**
- **[🗓️ AI 技術知識日報](/platform/ai-daily)** — 附互動日報日曆，可依日期閱讀每日 AI 工程新知
- **[📰 Edge AI 研究週報](/platform/edge-ai-weekly)** — 附互動週報日曆，追蹤 Edge AI 與 MCU／NPU 部署論文
- **[💼 個人技術作品集](/platform/portfolio)** — 技術棧卡片、GIF 專案牆、獲獎成果與自動化工程實績
