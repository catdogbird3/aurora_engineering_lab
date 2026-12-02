# Aurora Engineering Lab 平台規劃與成本分析

不用錢！VitePress 本身是完全免費、MIT 授權的開源框架。搭配 GitHub Pages，就能做到零成本架設專業教學網站。

## 費用明細

<div class="aurora-kpi-grid">
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">基本教學網站預估每月營運成本</div>
    <div class="aurora-kpi-value">NT$0</div>
    <div class="aurora-kpi-sub">採用 GitHub 公開專案及免費託管方案</div>
  </div>
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">技術架構</div>
    <div class="aurora-kpi-value">VitePress + Vue 3</div>
    <div class="aurora-kpi-sub">MIT 授權開源，Git Push 後自動部署</div>
  </div>
</div>

| 項目 | 費用 |
| --- | --- |
| VitePress | 免費 |
| Node.js | 免費 |
| Vue 3 | 免費 |
| VS Code | 免費 |
| GitHub 公開 Repository | 免費 |
| GitHub Pages 網站託管 | 免費 |
| GitHub Actions 公開專案部署 | 免費 |
| HTTPS 安全憑證 | 免費 |
| SVG 精緻圖表 | 免費 |
| 互動式教學元件 | 免費 |
| 自訂網域（非必要） | 約 NT$300～1,000／年 |

## 免費版可以做到什麼？

- 無限新增教學章節（受 GitHub 儲存及服務限制）。
- 精緻的 SVG 架構圖，不會像 HackMD 那樣跑版。
- 互動式圖表、課程進度條（本網站已內建 `0/8` 與 `0/9` 互動進度元件）。
- 一鍵複製程式碼及 Prompt。
- 深淺色主題切換。
- 手機、平板、電腦自適應。
- 全站關鍵字搜尋。
- Git Push 後自動更新網站（已配置 `.github/workflows/deploy.yml`）。

## 跟 HackMD 最大的差別

| 功能 | HackMD | VitePress |
| --- | --- | --- |
| 線上直接編輯 | ✅ | 需透過 Git 或編輯器 |
| 自訂 CSS | 有限 | ✅ |
| 自訂互動元件 | 有限 | ✅ |
| 圖表排版自由度 | 較低 | 極高 |
| 專屬品牌設計 | 有限 | ✅ |
| 自動部署 | 不需要 | ✅ |
| 免費架站 | ✅ | ✅ |

::: warning 注意事項
免費 GitHub Pages 方案通常是公開網站。如果未來你想做付費課程、會員登入、學員專屬教材，就需要額外的身分驗證與存取控制機制。
:::

## 工作流建議：VitePress ＋ GitHub Pages ＋ Codex

將網站建構成自己的教學平台 **Aurora Engineering Lab**，持續擴充六大專欄：

1. **AI 工程實戰教學** — 以 [進階 AI 韌體工程實戰講義](/courses/firmware-ai-workflow/) 作為首發課程範本
2. **[韌體開發技術筆記](/platform/firmware-notes)** — C 語言、狀態機、Build Script 與實機驗證經驗
3. **[Edge AI 研究週報](/platform/edge-ai-weekly)** — Edge 模型與嵌入式工程前沿追蹤
4. **[AI 技術知識日報](/platform/ai-daily)** — 每日 Prompt 與 Agent 工作流摘錄
5. **[課前準備與教學策略](/courses/firmware-ai-workflow/05-prep-and-strategy)** — 課前環境檢查、確認訊息與實戰導入架構
6. **[個人技術作品集](/platform/portfolio)** — 專案成果與工程自動化實績展示

未來只要透過 Codex 或 Antigravity 新增 Markdown 章節、設計 SVG 圖表並 `git push`，GitHub Actions 就會自動完成建置與網站更新。

