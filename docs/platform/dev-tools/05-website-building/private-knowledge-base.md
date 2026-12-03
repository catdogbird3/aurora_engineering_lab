---
title: 私人知識庫實戰：VitePress × GitHub × Cloudflare Zero Trust
---
# 私人知識庫實戰：VitePress × GitHub × Cloudflare Zero Trust

> 本文為去識別化工程案例。所有名稱、網域、筆記與圖示均為教學範例，不連結任何實際私人站點。

## 01｜需求與架構選型

Markdown 筆記適合版本管理，但私人研究資料不應直接發布到公開 GitHub Pages。此方案將原始碼存於私人 GitHub repository，以 VitePress 產生靜態網站，再由 Cloudflare Workers Static Assets 提供服務，透過 Cloudflare Access 控制訪客身分。

```mermaid
flowchart LR
 A[Private Git repository] --> B[Workers Builds]
 B --> C[VitePress build]
 C --> D[Workers Static Assets]
 E[Browser] --> F[Cloudflare Access]
 F -->|Authorized| D
 F -->|Denied| G[Login or deny]
```

| 元件 | 責任 |
|---|---|
| GitHub Private Repository | 原始 Markdown、Vue 元件與版本歷史 |
| VitePress | 靜態 HTML、搜尋索引、導航與互動元件 |
| Workers Builds | 自動建置及部署 |
| Workers Static Assets | 提供建置後的檔案 |
| Cloudflare Access | 驗證身分與授權 |

私人 repository 不等於私人網站。Access 必須保護所有可存取部署內容的入口，包含預覽部署及靜態資產。

## 02｜建立專案

安裝 Node.js LTS 與 Git，建立新的私人 repository。在本機初始化：

```bash
mkdir private-notes-demo
cd private-notes-demo
npm init -y
npm install -D vitepress vue wrangler
mkdir -p docs/.vitepress/theme
npm pkg set 'scripts.docs:dev=vitepress dev docs'
npm pkg set 'scripts.docs:build=vitepress build docs'
npm pkg set 'scripts.docs:preview=vitepress preview docs'
```

建議提交 package-lock.json，CI 使用 npm ci 固定依賴。目錄如下：

```text
private-notes-demo/
  docs/
    index.md
    notes/example.md
    public/
    .vitepress/
      config.mts
      theme/index.ts
      theme/style.css
  package.json
  package-lock.json
  wrangler.jsonc
  .gitignore
```

.gitignore：

```text
node_modules/
docs/.vitepress/dist/
docs/.vitepress/cache/
.wrangler/
.env*
.dev.vars*
```

## 03｜VitePress 配置

docs/.vitepress/config.mts：

```ts
import { defineConfig } from 'vitepress'
export default defineConfig({
  lang: 'zh-Hant',
  title: 'Private Notes Demo',
  head: [['meta', { name: 'robots', content: 'noindex,nofollow,noarchive' }]],
  themeConfig: {
    nav: [{ text: '首頁', link: '/' }, { text: '筆記', link: '/notes/example' }],
    sidebar: [{ text: '研究筆記', items: [{ text: '範例', link: '/notes/example' }] }],
    search: { provider: 'local' }
  }
})
```

建立 docs/index.md 與 docs/notes/example.md，先只放虛構資料。執行 npm run docs:dev 本機預覽，再執行 npm run docs:build 驗證產物。noindex 只是搜尋引擎指示，不是存取控制。

## 04｜Workers Static Assets 部署

wrangler.jsonc：

```jsonc
{
  "name": "private-notes-demo",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./docs/.vitepress/dist" }
}
```

在 Cloudflare Workers & Pages 建立 Worker 並連結私人 GitHub repository，限制 GitHub App 的 repository 授權範圍。Workers Builds 設定：

| 欄位 | 範例 |
|---|---|
| Root directory | / |
| Production branch | main |
| Build command | npm run docs:build |
| Deploy command | npx wrangler deploy |

若建置服務要求 API token，使用其專用建置憑證流程，採最小權限，勿將 token 寫入 Markdown 或 Git。先部署虛構內容，確認建置成功後才進入權限驗收。Cloudflare 控制台介面可能隨版本調整。

## 05｜Zero Trust 存取控制

在 Worker 的 Access 設定啟用保護，選擇所有流量範圍，建立僅允許指定身分的政策。若使用 Cloudflare account members，務必確認帳號成員名單；多人帳號不等於僅自己可讀。也可依實際 Access 應用程式配置指定電子郵件與身分提供者。

確認 production、preview、自訂網域及 workers.dev 等所有實際啟用的入口均受保護，無法保護的入口應停用。不要假設只保護首頁就會保護所有資產。啟用多因素驗證，檢查登入工作階段期限及撤銷權限流程。

## 06｜客製化 UI：固定背景與閱讀區

docs/.vitepress/theme/index.ts：

```ts
import DefaultTheme from 'vitepress/theme'
import './style.css'
export default DefaultTheme
```

使用自行創作或有適當授權的 wallpaper.webp 放入 docs/public。以下示範固定背景，不包含任何私人圖檔。

```css
body { background: transparent; }
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: #e4f3f9 url('/wallpaper.webp') center / cover no-repeat;
}
#app { position: relative; z-index: 1; }
.Layout, .VPContent, .VPDoc { background: transparent; }
.VPDoc .content-container {
  background: rgba(255,255,255,.92);
  border-radius: 20px;
  padding: 24px;
}
.dark .VPDoc .content-container {
  background: rgba(23,41,46,.94);
}
@media (max-width: 640px) {
  body::before { background-size: contain; background-position: center bottom; }
  .VPDoc .content-container { padding: 12px; }
}
```

固定偽元素可避免部分手機瀏覽器對 background-attachment: fixed 的相容性問題。若網站部署於子路徑，資產 URL 需配合 base 設定。實際檢查文字對比、側欄與手機選單。

## 07｜互動式研究筆記

VitePress 支援在 Markdown 匯入 Vue 元件。可將雷達圖、SVG 流程圖、月曆與表單嵌入文章，而不是將全文縮成卡片。範例：

```vue
<script setup>
import { ref, onMounted, watch } from 'vue'
const note = ref('')
onMounted(() => {
  note.value = localStorage.getItem('demo-note') || ''
  watch(note, value => localStorage.setItem('demo-note', value))
})
</script>
<template>
  <label>練習紀錄 <textarea v-model="note" /></label>
</template>
```

localStorage 只存在當前瀏覽器與 origin，不是雲端同步或加密保管庫。Access 不會保護已經下載到裝置的資料；敏感資料應另行評估儲存策略。

## 08｜安全驗收與除錯

| 測試 | 預期 |
|---|---|
| 未登入無痕視窗開首頁 | 登入要求或拒絕 |
| 未登入開文章深層 URL | 不回傳私人內容 |
| 未登入請求實際 JS、圖片、搜尋索引 | 不回傳受保護內容 |
| 未授權身分登入 | 拒絕 |
| 授權身分登入 | 正常閱讀 |
| 實際 preview URL、自訂網域 | 同等保護或停用 |
| 手機與桌面 | 版面可讀、導航正常 |

使用開發者工具 Network 找出真實資產路徑，不要猜測雜湊檔名。亦可在未帶 cookie 的環境執行：

```bash
curl -sS -D headers.txt -o response.txt 'https://private.example.com/notes/example'
```

檢查狀態碼、Location 與 response body。登入頁或拒絕才是預期；單純 DNS 失敗不能證明 Access 生效。若出現建置失敗，依序檢查依賴、build log、dist 路徑、Worker 名稱、建置憑證與 Vue 編譯錯誤。若 CSS 未更新，確認最新部署版本及瀏覽器快取。

## 09｜公開教學的去敏感化

公開 repo 與私人 repo 完全分離。不要 fork 私人筆記後再刪除內容，因為 Git 歷史仍可能保留原始資料。只將重新撰寫的教學範例提交至公開 repo。排除真實站址、私人 repo 名稱、帳號識別資訊、Access policy 成員、token、截圖、個人筆記、原始圖片與搜尋索引。檢查程式碼、連結、圖片 metadata、建置產物及 Git diff。若憑證曾外洩，應撤銷並輪替，而非只刪除檔案。

## 10｜結論與官方文件

這套架構適合個人知識庫、內部教材與研究筆記的原型。靜態網站簡化維運，但不能取代資料分級、端點安全與存取驗收。服務免費額度與限制依供應商當期方案為準。

- [VitePress 官方文件](https://vitepress.dev/)
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/)
- [GitHub Repository 文件](https://docs.github.com/en/repositories)

本文為實際建置經驗的去識別化整理；範例程式與安全驗收清單尚未在獨立示範環境重新完整部署驗證。

## 11｜逐步操作圖解：從零開始

以下是依建置經驗重繪的操作示意，不是即時官方截圖。按鈕名稱可能因帳號、語言及控制台版本而異；遇到不同介面請以官方文件與實際欄位功能為準。全程先使用虛構筆記。

### Step 1｜GitHub｜建立私人版本庫

**進入位置：** github.com → 右上角 + → New repository

![GitHub｜建立私人版本庫操作示意](/tutorial-private-notes/step-1.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Repository name | private-notes-demo |
| Visibility | Private |
| Add README | 不勾選（已有本機專案） |

**執行：** Create repository。

**完成驗收：** 看到 Private 標籤；不要開啟 GitHub Pages。

### Step 2｜GitHub｜上傳專案

**進入位置：** Repository → Code → HTTPS

![GitHub｜上傳專案操作示意](/tutorial-private-notes/step-2.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Remote URL | 複製新版本庫 HTTPS URL |
| Branch | main |

**執行：** git push。

**完成驗收：** Code 頁面看到 package.json、docs 與 wrangler.jsonc。

在本機專案目錄執行（先完成第 02、03 節與 wrangler.jsonc）：

```bash
git init
git add .
git commit -m "Initial demo"
git branch -M main
git remote add origin https://github.com/EXAMPLE/private-notes-demo.git
git push -u origin main
```

若 remote 已存在，先用 `git remote -v` 確認，不要重複新增。Windows 可使用 Git Bash。

### Step 3｜Cloudflare｜建立 Worker

**進入位置：** Dashboard → Workers & Pages → Create application

![Cloudflare｜建立 Worker操作示意](/tutorial-private-notes/step-3.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| 產品 | Workers（不是 Pages） |
| 來源 | Connect to Git / Import a repository |
| Git provider | GitHub |

**執行：** Connect GitHub。

**完成驗收：** 進入 GitHub App 授權或版本庫選擇畫面。

### Step 4｜GitHub App｜限定授權

**進入位置：** GitHub App installation → Repository access

![GitHub App｜限定授權操作示意](/tutorial-private-notes/step-4.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Repository access | Only select repositories |
| Repository | private-notes-demo |

**執行：** Install / Save。

**完成驗收：** 返回 Cloudflare 並選取示範 repo。

### Step 5｜Cloudflare｜建置設定

**進入位置：** Worker → Settings → Builds（初次建立亦可能顯示設定表單）

![Cloudflare｜建置設定操作示意](/tutorial-private-notes/step-5.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Worker name | private-notes-demo |
| Production branch | main |
| Root directory | / |
| Build command | npm run docs:build |
| Deploy command | npx wrangler deploy |

**執行：** Save / Deploy。

**完成驗收：** Build log 出現 VitePress build 成功及 Worker 部署完成。

### Step 6｜Cloudflare｜建置憑證

**進入位置：** Worker → Settings → Builds → API token（若出現缺少憑證）

![Cloudflare｜建置憑證操作示意](/tutorial-private-notes/step-6.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Token | 使用建置服務提供的建立憑證流程 |
| Scope | 限必要帳號及部署權限 |

**執行：** Create token / Save。

**完成驗收：** 建置服務可使用憑證；不要把 token 複製到 repo。

### Step 7｜Cloudflare｜開啟 Access

**進入位置：** Worker → Access（部分介面位於 Settings 的 Access 區域）

![Cloudflare｜開啟 Access操作示意](/tutorial-private-notes/step-7.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Protect this Worker behind Access | 啟用 |
| Scope | All traffic |
| Authentication policy | Cloudflare account members（僅限適用的單人帳號） |
| Action | Allow |

**執行：** Save / Enable。

**完成驗收：** 確認顯示正式與預覽 URL 均需登入；若未涵蓋則另設保護或停用。

### Step 8｜Cloudflare｜檢查成員

**進入位置：** Account → Manage Account → Members（名稱可能不同）

![Cloudflare｜檢查成員操作示意](/tutorial-private-notes/step-8.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Members | 確認所有現有成員 |
| Invitations | 檢查待接受邀請 |
| MFA | 啟用多因素驗證 |

**執行：** Review。

**完成驗收：** 若不是單人帳號，改用限定指定身分的 Access 政策。

### Step 9｜瀏覽器｜驗收未登入

**進入位置：** Chrome → ⋮ → 新增無痕分頁

![瀏覽器｜驗收未登入操作示意](/tutorial-private-notes/step-9.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| URL | https://private.example.com/ |
| Deep link | /notes/example |
| Assets | 從 Network 複製實際資產 URL |

**執行：** Enter。

**完成驗收：** 應出現登入或拒絕，不應看到筆記或資產內容。

### Step 10｜瀏覽器｜驗收授權登入

**進入位置：** Access 登入頁 → 選擇已設定的身分提供者

![瀏覽器｜驗收授權登入操作示意](/tutorial-private-notes/step-10.svg)

| 欄位 | 操作與填寫內容 |
|---|---|
| Identity | 授權的測試帳號 |
| MFA | 依登入流程完成 |

**執行：** Sign in。

**完成驗收：** 能閱讀首頁及文章；另用未授權帳號驗證拒絕。

## 12｜常見卡關與下一步

| 現象 | 到哪裡檢查 | 修正 |
|---|---|---|
| 找不到私人 repo | GitHub Settings → Applications → Installed GitHub Apps | Configure，將示範 repo 加入授權 |
| Build failed | Worker → Deployments / Builds → 該次紀錄 | 展開 log，先修第一個錯誤；本機執行 npm run docs:build |
| 找不到 dist | Worker → Settings → Builds；wrangler.jsonc | 確認 root、build 指令與 assets.directory 一致 |
| Token unavailable | Worker → Settings → Builds | 依控制台建立或更新建置憑證，再重試 |
| 無痕仍可看到文章 | Worker → Access、Domains & Routes、preview 設定 | 停止放入私人資料，修正所有入口的政策並重測 |
| 更新未生效 | Deployments → 最新 commit | 確認部署成功，再重新整理或清除快取 |

通過第 08 節所有驗收後，才將虛構內容替換為自己的筆記。每次新增網域、預覽入口或改動 Access 政策都應重新驗收。
