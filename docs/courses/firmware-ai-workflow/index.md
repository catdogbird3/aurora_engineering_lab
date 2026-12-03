<script setup>
const scheduleItems = [
  { id: 's1', label: '環境確認與需求盤點', meta: '10 min' },
  { id: 's2', label: 'ChatGPT 與 Codex 進階操作', meta: '15 min' },
  { id: 's3', label: 'AI 閱讀大型專案', meta: '15 min' },
  { id: 's4', label: 'Wi-Fi Driver 自動 Debug', meta: '25 min' },
  { id: 's5', label: 'Test Case 自動生成', meta: '20 min' },
  { id: 's6', label: '遠端 SSH 與編譯', meta: '25 min' },
  { id: 's7', label: '燒錄檔自動交付', meta: '15 min' },
  { id: 's8', label: 'Git、回滾與履歷應用', meta: '15 min' },
]
</script>

# AI 實戰講義：AI 韌體自動化與除錯工作流

**課程主題：`AI-Assisted Firmware Development & Remote Debugging`**（`Project 2`）

::: info 課程定位與設計原則
本講義專為已具備 ChatGPT、Codex、Git 與 VS Code 基礎的韌體／嵌入式工程師設計，省略基本工具安裝與語法教學，聚焦於如何讓 AI 從單純的程式碼顧問，進化成能**實際操作開發環境的工程助手**。

- **建議時長**：120～150 分鐘（以實際操作為主，理論為輔）
- **核心主軸**：整堂課圍繞同一個 **Wi-Fi Driver 故障案例**，不拆開介紹零散 AI 工具，而是建立一套完整的 `AI Agent × 韌體開發 × 遠端編譯 × 自動化 Debug` 工程工作流。
:::

## 01｜課程需求與學習目標

| 工程實務需求 | 現場教學內容 |
| --- | --- |
| 進階 ChatGPT 操作 | Context Engineering、任務拆解 |
| AI 自動修改 Code | Codex Agent |
| AI 自動 Debug | Terminal、Log、迭代修正 |
| Test Case 驗證 | 自動生成與執行測試 |
| 個人電腦連公司電腦 | 公司核准的 VPN／遠端桌面 |
| 連接公司 Server | SSH、VS Code Remote SSH |
| 遠端編譯 Firmware | Build Script、Toolchain |
| 交付燒錄檔 | Artifact、SCP、Checksum |
| 增加履歷競爭力 | AI 工程自動化實績 |

## 02｜最終要完成的系統架構

建議架構如下（實際連線方式依公司 IT 政策調整）：

<ArchitectureDiagram kind="system" />

::: tip 架構拆解心法
在這個架構中，**遠端連線**、**AI Debug**、**自動編譯** 是三個不同的技術問題：教學時先各自驗證打通，最後才把它們串成自動化工作流。
:::

## 03｜現場 DEMO 課程表

可於上課現場直接勾選追蹤進度（自動儲存在瀏覽器本機）：

<InteractiveChecklist
  storage-key="aurora-firmware-instructor-progress-v1"
  title="講師教學進度"
  total-label="預計總時間 140 分鐘"
  :items="scheduleItems"
/>

## 章節導覽

1. **[DEMO 1–2：ChatGPT、Codex 與 AGENTS.md](/courses/firmware-ai-workflow/01-chatgpt-codex)** — 工具分工、唯讀專案理解、建立專案規範
2. **[DEMO 3–4：Wi-Fi Driver 自動 Debug 與 Test Case](/courses/firmware-ai-workflow/02-wifi-debug-test)** — 狀態機 Bug 重現、5 次迭代修正與測試驗證
3. **[DEMO 5–7：遠端 SSH、自動編譯與燒錄檔交付](/courses/firmware-ai-workflow/03-remote-build)** — Remote-SSH、tmux、`build.sh` 與 SCP + SHA-256 交付包
4. **[DEMO 8 & 進階：Git 熱修、成熟度與履歷應用](/courses/firmware-ai-workflow/04-git-maturity-career)** — Hotfix、`git bisect`、Lv.1～5 成熟度與履歷實績
5. **[課前準備、課前訊息與現場教學策略](/courses/firmware-ai-workflow/05-prep-and-strategy)** — 0/9 環境檢查、一鍵複製課前訊息與雙方分工

## AI 實戰講義｜全專案清單

- **[📌 講義專案總覽與 GitHub 去重對照](/platform/projects/)** — 瀏覽四大實戰專案與互動實驗室總表
- **[🎁 Project 1｜AI 新手大禮包](/platform/edge-ai/01-ai-starter-pack/)** <ArticleCountBadge domain="aiStarterPack" tone="amber" /> — 通用 AI、Coding IDE 與三大 Edge AI 開發板實戰
- **[🖐️ Project 3｜Edge AI 雙手體感節奏遊戲（HandGestureGame）](/platform/projects/hand-gesture-game/)** <ArticleCountBadge domain="handGestureGame" unit="頁" tone="sky" /> — 系統架構原理 + Hailo-10H NPU / GPU 去敏程式碼
- **[🚗 Project 4｜A3C 多智能體高速公路強化學習模擬](/platform/projects/a3c-highway-rl/)** <ArticleCountBadge domain="a3cHighway" unit="頁" tone="violet" /> — Actor-Critic 圓環模擬動畫與多執行緒訓練程式

