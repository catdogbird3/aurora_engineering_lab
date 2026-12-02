---
layout: home

hero:
  name: "Aurora Engineering Lab"
  text: "AI 工程實戰 × 韌體與系統知識庫"
  tagline: "結合 AI Coding Agent、嵌入式韌體開發、BLE 無線通訊、SELD 聲學定位與硬體密碼學的互動式技術知識平台。"
  image:
    src: /logo.svg
    alt: Aurora Engineering Lab Logo
  actions:
    - theme: brand
      text: 進入 AI 韌體實戰講義
      link: /courses/firmware-ai-workflow/
    - theme: alt
      text: 探索知識庫與工作流
      link: /platform/

features:
  - icon: 🤖
    title: AI 工程實戰講義
    details: 圍繞 Wi-Fi Driver 自動 Debug、AGENTS.md、遠端 SSH + tmux 編譯與 SHA-256 交付工作流。
    link: /courses/firmware-ai-workflow/
  - icon: 🔧
    title: 韌體與 BLE 藍牙工程
    details: 21 篇實戰筆記：MIPI DRM、FreeRTOS、Zephyr、Secure DFU Bootloader 與 BLE Day 1–4 專區。
    link: /platform/firmware-notes/
  - icon: 🎧
    title: Edge AI、SELD 與 FPGA 研究
    details: 18 篇精選：AI 新手大禮包、OpenMV AE3 雙 NPU、SALSA 聽聲辨位與 Crystal-Kyber FPGA。
    link: /platform/edge-ai/
  - icon: 🛠️
    title: 開發環境與自動化案例
    details: 19 篇實作：Docker、Miniforge、C++、Tkinter、Gmail 記帳自動化與 HTML PC 測試工具。
    link: /platform/dev-tools/
  - icon: 🧩
    title: 演算法練功坊
    details: LeetCode Day 1–12 解題思路整理，依陣列雙指標、字串鏈結串列與動態規劃分類。
    link: /platform/algorithms/
  - icon: 📰
    title: AI 技術知識日報
    details: 每日自動同步更新 AI 工程前線新知與實戰工作流，支援 GitHub API 寫入與自動部署。
    link: /platform/ai-daily
---

## 知識分區導覽（Bento Zone Explorer）

依技術領域獨立分區，每個分區皆支援多層子目錄折疊與全站即時關鍵字搜尋：

<div class="aurora-bento-grid">
  <a class="aurora-bento-card" href="./platform/firmware-notes/05-ble-and-ant/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">BLE / ANT+</span>
        <span class="aurora-bento-count">6 篇</span>
      </div>
      <div class="aurora-bento-title">BLE 藍牙無線通訊專區</div>
      <div class="aurora-bento-desc">BLE Day 1–4 廣播型態、位址、封包結構、低功耗連線與 nRF52832 ANT+ 開發。</div>
    </div>
    <div class="aurora-bento-foot">進入 BLE 專區 →</div>
  </a>

  <a class="aurora-bento-card" href="./platform/edge-ai/02-audio-seld/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">AUDIO / SELD</span>
        <span class="aurora-bento-count">4 篇</span>
      </div>
      <div class="aurora-bento-title">SELD 音訊與聲學定位專區</div>
      <div class="aurora-bento-desc">音訊訊號鏈、機器聽聲辨位、SALSA NIPD 與 DCASE 2019–2025 深度剖析。</div>
    </div>
    <div class="aurora-bento-foot">進入 SELD 專區 →</div>
  </a>

  <a class="aurora-bento-card" href="./platform/edge-ai/01-ai-starter-pack/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">AI PACK</span>
        <span class="aurora-bento-count">8 篇</span>
      </div>
      <div class="aurora-bento-title">AI 新手大禮包（完整系列）</div>
      <div class="aurora-bento-desc">通用 AI 乾貨、AI Coding IDE 三種模式、英飛凌／新唐／Alif Edge AI 與 50 組實戰提示詞。</div>
    </div>
    <div class="aurora-bento-foot">打開大禮包 →</div>
  </a>

  <a class="aurora-bento-card" href="./platform/edge-ai/03-crypto-fpga-kyber/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">FPGA / PQC</span>
        <span class="aurora-bento-count">6 篇</span>
      </div>
      <div class="aurora-bento-title">Crystal-Kyber 密碼學專區</div>
      <div class="aurora-bento-desc">FPGA 實現、FFT vs NTT 實驗剖析、HMAC 安全性與 Mermaid 泳道加解密架構圖。</div>
    </div>
    <div class="aurora-bento-foot">進入 Kyber 專區 →</div>
  </a>

  <a class="aurora-bento-card" href="./platform/firmware-notes/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">FIRMWARE</span>
        <span class="aurora-bento-count">21 篇</span>
      </div>
      <div class="aurora-bento-title">MCU、RTOS 與驅動開發</div>
      <div class="aurora-bento-desc">MIPI DRM、CSD/CSX 觸控、FreeRTOS Queue、Zephyr、Mutex 與 Secure DFU Bootloader。</div>
    </div>
    <div class="aurora-bento-foot">進入韌體專區 →</div>
  </a>

  <a class="aurora-bento-card" href="./platform/dev-tools/04-automation-cases/">
    <div>
      <div class="aurora-bento-top">
        <span class="aurora-bento-tag">AUTOMATION</span>
        <span class="aurora-bento-count">4 篇</span>
      </div>
      <div class="aurora-bento-title">自動化工具與 PC Tool 案例</div>
      <div class="aurora-bento-desc">HTML PC 測試介面、Gmail 支出自動化、Python 壓縮圖片與自動化 Google 表單工作流。</div>
    </div>
    <div class="aurora-bento-foot">查看實戰案例 →</div>
  </a>
</div>

## 平台工程指標

<div class="aurora-kpi-grid">
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">已收錄公開技術筆記</div>
    <div class="aurora-kpi-value">70+ 篇</div>
    <div class="aurora-kpi-sub">橫跨韌體、BLE、SELD、Edge AI、FPGA 與自動化案例</div>
  </div>
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">互動元件與圖表支援</div>
    <div class="aurora-kpi-value">SVG + Mermaid</div>
    <div class="aurora-kpi-sub">深淺色自適應流程圖、Prompt 一鍵複製、課程進度條</div>
  </div>
  <div class="aurora-kpi-card">
    <div class="aurora-kpi-label">本機內容管理工作台</div>
    <div class="aurora-kpi-value">Content Studio</div>
    <div class="aurora-kpi-sub">執行 npm run studio 即可新增資料夾與移動文章</div>
  </div>
</div>
