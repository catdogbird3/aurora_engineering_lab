<script setup lang="ts">
defineProps<{
  kind: 'system' | 'state-machine' | 'delivery' | 'maturity' | 'platform-workflow' | 'hand-gesture-game' | 'free-rag-failover'
}>()
</script>

<template>
  <figure class="aurora-diagram-wrap">
    <!-- 1. System Architecture -->
    <svg
      v-if="kind === 'system'"
      viewBox="0 0 920 330"
      role="img"
      aria-label="遠端連線、AI Debug 與自動編譯系統架構圖"
      class="aurora-svg"
    >
      <defs>
        <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
        <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
        </marker>
      </defs>

      <!-- Zone 1: Personal Laptop -->
      <rect x="18" y="28" width="190" height="206" rx="14" class="svg-box" />
      <text x="113" y="56" text-anchor="middle" class="svg-tag">1. 個人筆電</text>
      <text x="113" y="82" text-anchor="middle" class="svg-title">遠端開發端點</text>
      <text x="113" y="106" text-anchor="middle" class="svg-sub">個人開發筆電</text>
      <rect x="38" y="128" width="150" height="36" rx="8" class="svg-pill" />
      <text x="113" y="151" text-anchor="middle" class="svg-pill-text">公司核准 VPN</text>
      <rect x="38" y="174" width="150" height="36" rx="8" class="svg-pill" />
      <text x="113" y="197" text-anchor="middle" class="svg-pill-text">遠端桌面 (RDP)</text>

      <!-- Arrow 1 -> 2 -->
      <line x1="210" y1="130" x2="254" y2="130" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#arrow-sky)" />
      <text x="232" y="118" text-anchor="middle" class="svg-edge">VPN</text>

      <!-- Zone 2: Company Workstation -->
      <rect x="260" y="28" width="210" height="206" rx="14" class="svg-box" />
      <text x="365" y="56" text-anchor="middle" class="svg-tag">2. 公司工作電腦</text>
      <text x="365" y="82" text-anchor="middle" class="svg-title">AI 控制與開發台</text>
      <text x="365" y="106" text-anchor="middle" class="svg-sub">VS Code + Remote-SSH</text>
      <rect x="280" y="128" width="170" height="36" rx="8" class="svg-pill" />
      <text x="365" y="151" text-anchor="middle" class="svg-pill-text">ChatGPT (架構分析)</text>
      <rect x="280" y="174" width="170" height="36" rx="8" class="svg-pill" />
      <text x="365" y="197" text-anchor="middle" class="svg-pill-text">Codex Agent (自動修碼)</text>

      <!-- Arrow 2 -> 3 -->
      <line x1="472" y1="130" x2="516" y2="130" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#arrow-sky)" />
      <text x="494" y="118" text-anchor="middle" class="svg-edge">SSH</text>

      <!-- Zone 3: Company Linux Build Server -->
      <rect x="522" y="28" width="220" height="206" rx="14" class="svg-box-highlight" />
      <text x="632" y="56" text-anchor="middle" class="svg-tag">3. 公司 Build Server</text>
      <text x="632" y="82" text-anchor="middle" class="svg-title">Linux 編譯與測試主機</text>
      <text x="632" y="106" text-anchor="middle" class="svg-sub">tmux 持久化工作階段</text>
      <rect x="542" y="128" width="180" height="36" rx="8" class="svg-pill" />
      <text x="632" y="151" text-anchor="middle" class="svg-pill-text">Makefile / build.sh / GCC</text>
      <rect x="542" y="174" width="180" height="36" rx="8" class="svg-pill" />
      <text x="632" y="197" text-anchor="middle" class="svg-pill-text">Unit Test + Git Branch</text>

      <!-- Arrow 3 -> 4 -->
      <line x1="744" y1="130" x2="778" y2="130" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-emerald)" />
      <text x="761" y="118" text-anchor="middle" class="svg-edge">SCP</text>

      <!-- Zone 4: Delivery -->
      <rect x="784" y="28" width="118" height="206" rx="14" class="svg-box" />
      <text x="843" y="56" text-anchor="middle" class="svg-tag">4. 產物交付</text>
      <text x="843" y="82" text-anchor="middle" class="svg-title">Release 包</text>
      <text x="843" y="116" text-anchor="middle" class="svg-sub">firmware.bin</text>
      <text x="843" y="138" text-anchor="middle" class="svg-sub">SHA-256</text>
      <text x="843" y="160" text-anchor="middle" class="svg-sub">build.log</text>
      <text x="843" y="182" text-anchor="middle" class="svg-sub">test_report</text>
      <text x="843" y="204" text-anchor="middle" class="svg-sub">實機燒錄驗證</text>

      <!-- Bottom Legend -->
      <rect x="18" y="254" width="884" height="54" rx="10" class="svg-note-bg" />
      <text x="460" y="278" text-anchor="middle" class="svg-note-title">三個獨立技術問題，最後串成完整工程流</text>
      <text x="460" y="298" text-anchor="middle" class="svg-sub">① 遠端連線（VPN + RDP + SSH + tmux）　② AI Debug（AGENTS.md + 最小修正 + 單元測試）　③ 自動編譯與交付（build.sh + SCP + SHA-256）</text>
    </svg>

    <!-- 2. Wi-Fi Driver State Machine -->
    <svg
      v-else-if="kind === 'state-machine'"
      viewBox="0 0 880 300"
      role="img"
      aria-label="Wi-Fi Driver 狀態機與斷線重連 Bug 示意圖"
      class="aurora-svg"
    >
      <defs>
        <marker id="sm-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
        <marker id="sm-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
        </marker>
        <marker id="sm-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
        </marker>
      </defs>

      <!-- States -->
      <rect x="34" y="64" width="180" height="68" rx="12" class="svg-box" />
      <text x="124" y="95" text-anchor="middle" class="svg-title">WIFI_IDLE</text>
      <text x="124" y="117" text-anchor="middle" class="svg-sub">wifi_process() 觸發連線</text>

      <rect x="314" y="64" width="200" height="68" rx="12" class="svg-box" />
      <text x="414" y="95" text-anchor="middle" class="svg-title">WIFI_CONNECTING</text>
      <text x="414" y="117" text-anchor="middle" class="svg-sub">等待 AP 握手完成</text>

      <rect x="614" y="64" width="220" height="68" rx="12" class="svg-box-highlight" />
      <text x="724" y="95" text-anchor="middle" class="svg-title">WIFI_CONNECTED</text>
      <text x="724" y="117" text-anchor="middle" class="svg-sub">正常連線中</text>

      <!-- Normal transitions -->
      <line x1="216" y1="98" x2="308" y2="98" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#sm-sky)" />
      <text x="262" y="86" text-anchor="middle" class="svg-edge">wifi_connect()</text>

      <line x1="516" y1="98" x2="608" y2="98" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#sm-sky)" />
      <text x="562" y="86" text-anchor="middle" class="svg-edge">on_connected()</text>

      <!-- BUG loop on WIFI_CONNECTED -->
      <path d="M 760 62 C 790 16, 660 16, 690 62" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sm-rose)" />
      <text x="724" y="24" text-anchor="middle" class="svg-bug">BUG: wifi_on_disconnected() 未切換狀態（卡死）</text>

      <!-- FIX return path -->
      <path d="M 724 134 L 724 202 L 124 202 L 124 138" fill="none" stroke="#10b981" stroke-width="2.5" marker-end="url(#sm-emerald)" />
      <rect x="264" y="182" width="330" height="36" rx="8" class="svg-fix-pill" />
      <text x="429" y="205" text-anchor="middle" class="svg-fix-text">FIX：斷線後轉回 WIFI_IDLE（由 wifi_process 重新連線）</text>

      <!-- Error Box -->
      <rect x="34" y="238" width="800" height="44" rx="10" class="svg-note-bg" />
      <text x="434" y="265" text-anchor="middle" class="svg-sub">額外防護：實務上需考慮 WIFI_ERROR、重試次數上限與退避策略（Backoff），避免無限快速重連。</text>
    </svg>

    <!-- 3. Delivery Pipeline -->
    <svg
      v-else-if="kind === 'delivery'"
      viewBox="0 0 920 210"
      role="img"
      aria-label="燒錄檔自動交付七步驟流程圖"
      class="aurora-svg"
    >
      <defs>
        <marker id="dl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
      </defs>
      <g v-for="(step, idx) in [
        { n: '1', t: 'AI 修正', s: 'Wi-Fi Driver' },
        { n: '2', t: 'Server 編譯', s: 'build.sh' },
        { n: '3', t: '自動測試', s: 'Regression' },
        { n: '4', t: '產生 Binary', s: 'firmware.bin' },
        { n: '5', t: '版本校驗', s: 'SHA-256' },
        { n: '6', t: 'SCP 傳輸', s: '公司交付目錄' },
        { n: '7', t: '通知燒錄', s: '同仁實機測試' },
      ]" :key="step.n">
        <rect :x="12 + idx * 129" y="34" width="114" height="122" rx="12" :class="idx === 6 ? 'svg-box-highlight' : 'svg-box'" />
        <circle :cx="69 + idx * 129" cy="60" r="14" fill="#0ea5e9" />
        <text :x="69 + idx * 129" y="65" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">{{ step.n }}</text>
        <text :x="69 + idx * 129" y="102" text-anchor="middle" class="svg-title">{{ step.t }}</text>
        <text :x="69 + idx * 129" y="126" text-anchor="middle" class="svg-sub">{{ step.s }}</text>
        <line
          v-if="idx < 6"
          :x1="126 + idx * 129"
          y1="95"
          :x2="139 + idx * 129"
          y2="95"
          stroke="#0ea5e9"
          stroke-width="2"
          marker-end="url(#dl-arrow)"
        />
      </g>
      <text x="460" y="188" text-anchor="middle" class="svg-sub">完整交付包應包含 firmware.bin、firmware.bin.sha256、build.log、test_report.txt、version.txt 與 CHANGELOG.md</text>
    </svg>

    <!-- 5. Platform Technical Workflow -->
    <svg
      v-else-if="kind === 'platform-workflow'"
      viewBox="0 0 920 310"
      role="img"
      aria-label="Aurora Engineering Lab 平台技術工作流架構圖"
      class="aurora-svg"
    >
      <defs>
        <marker id="pw-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
        <marker id="pw-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
        </marker>
      </defs>

      <!-- Step 1: Authoring -->
      <rect x="16" y="28" width="200" height="196" rx="14" class="svg-box" />
      <text x="116" y="56" text-anchor="middle" class="svg-tag">1. 內容與管理來源</text>
      <text x="116" y="82" text-anchor="middle" class="svg-title">Markdown + Studio</text>
      <rect x="34" y="102" width="164" height="32" rx="8" class="svg-pill" />
      <text x="116" y="122" text-anchor="middle" class="svg-pill-text">docs/ 講義與專欄</text>
      <rect x="34" y="142" width="164" height="32" rx="8" class="svg-pill" />
      <text x="116" y="162" text-anchor="middle" class="svg-pill-text">labs/ + Content Studio</text>
      <text x="116" y="200" text-anchor="middle" class="svg-sub">單一來源 &amp; 自動掃描目錄</text>

      <line x1="218" y1="126" x2="250" y2="126" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#pw-sky)" />

      <!-- Step 2: VitePress Build -->
      <rect x="254" y="28" width="204" height="196" rx="14" class="svg-box" />
      <text x="356" y="56" text-anchor="middle" class="svg-tag">2. 建置與知識切塊</text>
      <text x="356" y="82" text-anchor="middle" class="svg-title">VitePress + Vue 3</text>
      <rect x="272" y="102" width="168" height="32" rx="8" class="svg-pill" />
      <text x="356" y="122" text-anchor="middle" class="svg-pill-text">13 個全域 Vue 互動元件</text>
      <rect x="272" y="142" width="168" height="32" rx="8" class="svg-pill" />
      <text x="356" y="162" text-anchor="middle" class="svg-pill-text">RAG 切塊 &amp; 本機搜尋</text>
      <text x="356" y="200" text-anchor="middle" class="svg-sub">自動統計篇數 &amp; 建置索引</text>

      <line x1="460" y1="126" x2="492" y2="126" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#pw-sky)" />

      <!-- Step 3: GitHub Actions CI/CD -->
      <rect x="496" y="28" width="204" height="196" rx="14" class="svg-box-highlight" />
      <text x="598" y="56" text-anchor="middle" class="svg-tag">3. CI/CD 自動部署</text>
      <text x="598" y="82" text-anchor="middle" class="svg-title">GitHub Actions</text>
      <rect x="514" y="102" width="168" height="32" rx="8" class="svg-pill" />
      <text x="598" y="122" text-anchor="middle" class="svg-pill-text">git push main 觸發</text>
      <rect x="514" y="142" width="168" height="32" rx="8" class="svg-pill" />
      <text x="598" y="162" text-anchor="middle" class="svg-pill-text">npm ci &amp; docs:build</text>
      <text x="598" y="200" text-anchor="middle" class="svg-sub">自動偵測 Pages base 路徑</text>

      <line x1="702" y1="126" x2="734" y2="126" stroke="#10b981" stroke-width="2.5" marker-end="url(#pw-emerald)" />

      <!-- Step 4: Hosting & RAG Proxy -->
      <rect x="738" y="28" width="166" height="196" rx="14" class="svg-box" />
      <text x="821" y="56" text-anchor="middle" class="svg-tag">4. 線上發布與 AI RAG</text>
      <text x="821" y="82" text-anchor="middle" class="svg-title">Pages + Worker</text>
      <rect x="754" y="102" width="134" height="32" rx="8" class="svg-fix-pill" />
      <text x="821" y="122" text-anchor="middle" class="svg-fix-text">HTTPS 靜態全球發布</text>
      <rect x="754" y="142" width="134" height="32" rx="8" class="svg-pill" />
      <text x="821" y="162" text-anchor="middle" class="svg-pill-text">Groq Llama RAG 代理</text>
      <text x="821" y="200" text-anchor="middle" class="svg-sub">CORS 鎖定 &amp; 零成本維運</text>

      <!-- Bottom Strip -->
      <rect x="16" y="242" width="888" height="50" rx="10" class="svg-note-bg" />
      <text x="460" y="264" text-anchor="middle" class="svg-note-title">Git-Driven Docs + Build-Time RAG Chunking + Cloudflare Worker (Groq Llama 3.3)</text>
      <text x="460" y="282" text-anchor="middle" class="svg-sub">Markdown 寫入 → VitePress 建置知識塊與互動介面 → GitHub Pages 發布 → Cloudflare Worker 安全轉發 Groq AI 檢索作答</text>
    </svg>

    <!-- 6. HandGestureGame Edge AI Architecture -->
    <svg
      v-else-if="kind === 'hand-gesture-game'"
      viewBox="0 0 1040 430"
      role="img"
      aria-label="HandGestureGame Edge AI 雙手體感節奏遊戲系統架構圖"
      class="aurora-svg hgg-svg"
    >
      <defs>
        <linearGradient id="hgg-grad-card" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#14b8a6" stop-opacity="0.10" />
        </linearGradient>
        <linearGradient id="hgg-grad-npu" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#34d399" stop-opacity="0.12" />
        </linearGradient>
        <linearGradient id="hgg-grad-gpu" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#818cf8" stop-opacity="0.14" />
        </linearGradient>
        <marker id="hgg-arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
        <marker id="hgg-arrow-mint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#14b8a6" />
        </marker>
        <marker id="hgg-arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#818cf8" />
        </marker>
      </defs>

      <!-- Top Row Stage 1: Network Camera (x=14..234, w=220) -->
      <rect x="14" y="20" width="220" height="174" rx="16" class="svg-box" />
      <rect x="14" y="20" width="220" height="174" rx="16" fill="url(#hgg-grad-card)" />
      <rect x="28" y="34" width="94" height="22" rx="11" class="svg-pill" />
      <text x="75" y="49" text-anchor="middle" class="svg-pill-text" font-size="11">1. 影像輸入</text>
      <text x="124" y="79" text-anchor="middle" class="svg-title" font-size="14.5">網路攝影機串流節點</text>
      <text x="124" y="100" text-anchor="middle" class="svg-sub">WebSocket 640×640</text>
      <rect x="28" y="116" width="192" height="28" rx="8" class="svg-pill" />
      <text x="124" y="134" text-anchor="middle" class="svg-pill-text" font-size="11">JSON + Base64 JPEG</text>
      <rect x="28" y="152" width="192" height="28" rx="8" class="svg-pill" />
      <text x="124" y="170" text-anchor="middle" class="svg-pill-text" font-size="11">Wi-Fi / USB 網路雙模</text>

      <!-- Arrow 1 -> 2 -->
      <line x1="236" y1="106" x2="262" y2="106" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#hgg-arrow-sky)" />
      <text x="249" y="95" text-anchor="middle" class="svg-edge" font-size="10.5">WS</text>

      <!-- Top Row Stage 2: Stream Receiver (x=268..500, w=232) -->
      <rect x="268" y="20" width="232" height="174" rx="16" class="svg-box" />
      <rect x="268" y="20" width="232" height="174" rx="16" fill="url(#hgg-grad-card)" />
      <rect x="282" y="34" width="110" height="22" rx="11" class="svg-pill" />
      <text x="337" y="49" text-anchor="middle" class="svg-pill-text" font-size="11">2. 抗卡頓接收層</text>
      <text x="384" y="79" text-anchor="middle" class="svg-title" font-size="14.5">recamera_receiver.py</text>
      <text x="384" y="100" text-anchor="middle" class="svg-sub">接收與解碼雙執行緒解耦</text>
      <rect x="282" y="116" width="204" height="28" rx="8" class="svg-pill" />
      <text x="384" y="134" text-anchor="middle" class="svg-pill-text" font-size="11">TCP_NODELAY + Drop-Oldest</text>
      <rect x="282" y="152" width="204" height="28" rx="8" class="svg-pill" />
      <text x="384" y="170" text-anchor="middle" class="svg-pill-text" font-size="11">1.8s Watchdog 快速重連</text>

      <!-- Arrow 2 -> 3 -->
      <line x1="502" y1="106" x2="530" y2="106" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#hgg-arrow-sky)" />
      <text x="516" y="95" text-anchor="middle" class="svg-edge" font-size="10.5">Frame</text>

      <!-- Top Row Stage 3: Detector Orchestrator (x=536..768, w=232) -->
      <rect x="536" y="20" width="232" height="174" rx="16" class="svg-box" />
      <rect x="536" y="20" width="232" height="174" rx="16" fill="url(#hgg-grad-card)" />
      <rect x="550" y="34" width="114" height="22" rx="11" class="svg-pill" />
      <text x="607" y="49" text-anchor="middle" class="svg-pill-text" font-size="11">3. 四層手勢調度</text>
      <text x="652" y="79" text-anchor="middle" class="svg-title" font-size="14.5">hand_detector.py</text>
      <text x="652" y="100" text-anchor="middle" class="svg-sub">非同步影像擷取與幾何判定</text>
      <rect x="550" y="116" width="204" height="28" rx="8" class="svg-pill" />
      <text x="652" y="134" text-anchor="middle" class="svg-pill-text" font-size="11">鏡像座標 → 左右手 (L / R)</text>
      <rect x="550" y="152" width="204" height="28" rx="8" class="svg-pill" />
      <text x="652" y="170" text-anchor="middle" class="svg-pill-text" font-size="11">指尖／掌骨距離比開合分類</text>

      <!-- Arrow 3 -> 4 (Primary NPU) -->
      <line x1="770" y1="106" x2="798" y2="106" stroke="#14b8a6" stroke-width="2.8" marker-end="url(#hgg-arrow-mint)" />
      <text x="784" y="95" text-anchor="middle" class="svg-fix-text" font-size="10.5">Tier 4</text>

      <!-- Top Row Stage 4: Hailo-10H NPU (x=804..1026, w=222) -->
      <rect x="804" y="20" width="222" height="174" rx="16" class="svg-box-highlight" />
      <rect x="804" y="20" width="222" height="174" rx="16" fill="url(#hgg-grad-npu)" />
      <rect x="818" y="34" width="116" height="22" rx="11" class="svg-fix-pill" />
      <text x="876" y="49" text-anchor="middle" class="svg-fix-text" font-size="11">4A. NPU 首選推論</text>
      <text x="915" y="79" text-anchor="middle" class="svg-title" font-size="14.5">Hailo-10H 加速器</text>
      <text x="915" y="100" text-anchor="middle" class="svg-sub">hailo_backend.py (~30 FPS)</text>
      <rect x="818" y="116" width="194" height="28" rx="8" class="svg-pill" />
      <text x="915" y="134" text-anchor="middle" class="svg-pill-text" font-size="11">192×192 Palm (2016 Anchor)</text>
      <rect x="818" y="152" width="194" height="28" rx="8" class="svg-pill" />
      <text x="915" y="170" text-anchor="middle" class="svg-pill-text" font-size="11">224×224 點位 + M⁻¹ 反投影</text>

      <!-- Dashed Fallback Arrow from Detector -> Fallback Panel -->
      <path d="M 596 196 L 596 222 L 258 222 L 258 250" fill="none" stroke="#818cf8" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#hgg-arrow-violet)" />
      <rect x="330" y="210" width="206" height="22" rx="11" class="svg-note-bg" />
      <text x="433" y="225" text-anchor="middle" class="svg-edge" font-size="11">無 NPU 或桌面環境時無縫自動降級</text>

      <!-- Bottom Left: Fallback Tiers Panel (x=14..500, w=486) -->
      <rect x="14" y="256" width="486" height="152" rx="16" class="svg-box" stroke-dasharray="6 4" />
      <rect x="28" y="272" width="146" height="22" rx="11" class="svg-pill" />
      <text x="101" y="287" text-anchor="middle" class="svg-pill-text" font-size="11">4B. 自動降級備援引擎</text>
      <text x="190" y="288" text-anchor="start" class="svg-sub">依環境依序切換 CPU / 演算法</text>

      <rect x="28" y="308" width="144" height="82" rx="12" class="svg-note-bg" />
      <text x="100" y="332" text-anchor="middle" class="svg-tag">Tier 1</text>
      <text x="100" y="354" text-anchor="middle" class="svg-title" font-size="12.5">MediaPipe Tasks</text>
      <text x="100" y="374" text-anchor="middle" class="svg-sub">GestureRecognizer</text>

      <rect x="185" y="308" width="144" height="82" rx="12" class="svg-note-bg" />
      <text x="257" y="332" text-anchor="middle" class="svg-tag">Tier 2</text>
      <text x="257" y="354" text-anchor="middle" class="svg-title" font-size="12.5">Hands Lite</text>
      <text x="257" y="374" text-anchor="middle" class="svg-sub">21 關鍵點幾何比</text>

      <rect x="342" y="308" width="144" height="82" rx="12" class="svg-note-bg" />
      <text x="414" y="332" text-anchor="middle" class="svg-tag">Tier 3 (零模型)</text>
      <text x="414" y="354" text-anchor="middle" class="svg-title" font-size="12.5">OpenCV 凸包缺陷</text>
      <text x="414" y="374" text-anchor="middle" class="svg-sub">HSV 遮罩 + 夾角計數</text>

      <!-- Arrows into GPU + Display Card -->
      <path d="M 915 196 L 915 248" fill="none" stroke="#14b8a6" stroke-width="2.8" marker-end="url(#hgg-arrow-mint)" />
      <text x="954" y="228" text-anchor="middle" class="svg-fix-text" font-size="11">OPEN / FIST</text>
      <line x1="502" y1="332" x2="530" y2="332" stroke="#818cf8" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#hgg-arrow-violet)" />

      <!-- Bottom Right: VideoCore VII GPU + MEMS Display (x=536..1026, w=490) -->
      <rect x="536" y="256" width="490" height="152" rx="16" class="svg-box-highlight" />
      <rect x="536" y="256" width="490" height="152" rx="16" fill="url(#hgg-grad-gpu)" />
      <rect x="550" y="272" width="144" height="22" rx="11" class="svg-fix-pill" />
      <text x="622" y="287" text-anchor="middle" class="svg-fix-text" font-size="11">5. GPU 渲染與光機輸出</text>
      <text x="708" y="288" text-anchor="start" class="svg-title" font-size="14">game.py · Raspberry Pi 5 VideoCore VII</text>

      <rect x="550" y="308" width="148" height="82" rx="12" class="svg-note-bg" />
      <text x="624" y="332" text-anchor="middle" class="svg-tag">SDL2 opengles2</text>
      <text x="624" y="354" text-anchor="middle" class="svg-title" font-size="12.5">VRAM 紋理快取</text>
      <text x="624" y="374" text-anchor="middle" class="svg-sub">60 FPS 硬體混合</text>

      <rect x="707" y="308" width="148" height="82" rx="12" class="svg-note-bg" />
      <text x="781" y="332" text-anchor="middle" class="svg-tag">雙軌狀態機</text>
      <text x="781" y="354" text-anchor="middle" class="svg-title" font-size="12.5">Edge-Trigger 判定</text>
      <text x="781" y="374" text-anchor="middle" class="svg-sub">校準 → 倒數 → 結算</text>

      <rect x="864" y="308" width="148" height="82" rx="12" class="svg-note-bg" />
      <text x="938" y="332" text-anchor="middle" class="svg-tag">DSI-1 雷射投影</text>
      <text x="938" y="354" text-anchor="middle" class="svg-title" font-size="12.5">800×600 @ 60Hz</text>
      <text x="938" y="374" text-anchor="middle" class="svg-sub">右下角 PiP 骨架預覽</text>
    </svg>

    <!-- 4. AI Maturity Levels -->
    <svg
      v-else-if="kind === 'maturity'"
      viewBox="0 0 900 280"
      role="img"
      aria-label="AI 自動化成熟度 Lv.1 到 Lv.5 階梯圖"
      class="aurora-svg"
    >
      <g v-for="(lv, idx) in [
        { lv: 'Lv.1', name: 'AI 問答助手', l1: '解釋語法、分析單一', l2: 'Function', badge: '' },
        { lv: 'Lv.2', name: 'AI Coding Assistant', l1: '生成程式碼、', l2: '協助修改', badge: '推測目前' },
        { lv: 'Lv.3', name: 'AI Coding Agent', l1: '操作專案、Terminal', l2: '與 Build 流程', badge: '推測目前' },
        { lv: 'Lv.4', name: 'AI Debug Agent', l1: '自動重現、修正、', l2: '測試與迭代', badge: '課堂實作' },
        { lv: 'Lv.5', name: 'AI Engineering Workflow', l1: '串接遠端環境、驗證', l2: '版本與交付', badge: '課程目標' },
      ]" :key="lv.lv">
        <rect
          :x="16 + idx * 175"
          :y="148 - idx * 28"
          width="162"
          :height="112 + idx * 28"
          rx="12"
          :class="idx === 4 ? 'svg-box-highlight' : 'svg-box'"
        />
        <text :x="97 + idx * 175" :y="176 - idx * 28" text-anchor="middle" class="svg-tag">{{ lv.lv }}</text>
        <text :x="97 + idx * 175" :y="200 - idx * 28" text-anchor="middle" class="svg-title" font-size="12">{{ lv.name }}</text>
        <text :x="97 + idx * 175" :y="224 - idx * 28" text-anchor="middle" class="svg-sub">{{ lv.l1 }}</text>
        <text :x="97 + idx * 175" :y="242 - idx * 28" text-anchor="middle" class="svg-sub">{{ lv.l2 }}</text>
        <rect
          v-if="lv.badge"
          :x="46 + idx * 175"
          y="228"
          width="102"
          height="22"
          rx="11"
          :class="idx === 4 ? 'svg-fix-pill' : 'svg-pill'"
        />
        <text
          v-if="lv.badge"
          :x="97 + idx * 175"
          y="243"
          text-anchor="middle"
          :class="idx === 4 ? 'svg-fix-text' : 'svg-pill-text'"
          font-size="11"
        >{{ lv.badge }}</text>
      </g>
    </svg>

    <!-- 7. Free High-Speed RAG & Multi-Engine Failover -->
    <svg
      v-else-if="kind === 'free-rag-failover'"
      viewBox="0 0 960 350"
      role="img"
      aria-label="NT$0 多引擎免費高速 RAG 與 VLM 自動備援流程圖"
      class="aurora-svg"
    >
      <defs>
        <marker id="fr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
        </marker>
        <marker id="fr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
        </marker>
        <marker id="fr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
        </marker>
      </defs>

      <!-- Top Flow: 1. Input -> 2. Local Recall -> 3. Cloudflare Worker -->
      <rect x="16" y="20" width="230" height="114" rx="14" class="svg-box" />
      <text x="131" y="45" text-anchor="middle" class="svg-tag">1. 使用者輸入</text>
      <text x="131" y="70" text-anchor="middle" class="svg-title">提問 / 網址 / 圖片</text>
      <rect x="34" y="86" width="194" height="30" rx="8" class="svg-pill" />
      <text x="131" y="106" text-anchor="middle" class="svg-pill-text">文字 / URL / 壓縮後 VLM 圖</text>

      <line x1="248" y1="77" x2="292" y2="77" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#fr-sky)" />
      <text x="270" y="66" text-anchor="middle" class="svg-edge">5ms</text>

      <rect x="296" y="20" width="276" height="114" rx="14" class="svg-box" />
      <text x="434" y="45" text-anchor="middle" class="svg-tag">2. 前端知識召回（零延遲）</text>
      <text x="434" y="70" text-anchor="middle" class="svg-title">rag.data.ts 本地檢索</text>
      <rect x="314" y="86" width="240" height="30" rx="8" class="svg-pill" />
      <text x="434" y="106" text-anchor="middle" class="svg-pill-text">Bigram + 同義詞命中 Top-5 段落</text>

      <line x1="574" y1="77" x2="618" y2="77" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#fr-sky)" />
      <text x="596" y="66" text-anchor="middle" class="svg-edge">HTTPS</text>

      <rect x="622" y="20" width="322" height="114" rx="14" class="svg-box-highlight" />
      <text x="783" y="45" text-anchor="middle" class="svg-tag">3. Cloudflare Worker 安全轉發</text>
      <text x="783" y="70" text-anchor="middle" class="svg-title">CORS 鎖定 + Secrets 隱藏 Key</text>
      <rect x="640" y="86" width="286" height="30" rx="8" class="svg-fix-pill" />
      <text x="783" y="106" text-anchor="middle" class="svg-fix-text">可選：遇網址先代抓文字再進 LLM</text>

      <!-- Vertical connector down to Failover Tier Row -->
      <line x1="783" y1="136" x2="783" y2="164" stroke="#10b981" stroke-width="2.5" />
      <line x1="126" y1="164" x2="834" y2="164" stroke="#10b981" stroke-width="2" />
      <line x1="126" y1="164" x2="126" y2="186" stroke="#10b981" stroke-width="2" marker-end="url(#fr-emerald)" />
      <line x1="362" y1="164" x2="362" y2="186" stroke="#f59e0b" stroke-width="2" marker-end="url(#fr-amber)" />
      <line x1="598" y1="164" x2="598" y2="186" stroke="#0ea5e9" stroke-width="2" marker-end="url(#fr-sky)" />
      <line x1="834" y1="164" x2="834" y2="186" stroke="#0ea5e9" stroke-width="2" marker-end="url(#fr-sky)" />

      <!-- Tier 1: Groq -->
      <rect x="16" y="192" width="220" height="118" rx="14" class="svg-box-highlight" />
      <text x="126" y="217" text-anchor="middle" class="svg-fix-text">第一順位（速度優先）</text>
      <text x="126" y="242" text-anchor="middle" class="svg-title">Groq LPU (~0.6s)</text>
      <text x="126" y="264" text-anchor="middle" class="svg-sub">GPT-OSS / Qwen3.8 VLM</text>
      <rect x="34" y="274" width="184" height="24" rx="8" class="svg-pill" />
      <text x="126" y="290" text-anchor="middle" class="svg-pill-text">Compound 支援讀網址</text>

      <!-- Failover arrow 1 -> 2 -->
      <line x1="238" y1="250" x2="250" y2="250" stroke="#f59e0b" stroke-width="2" marker-end="url(#fr-amber)" />

      <!-- Tier 2: Cerebras -->
      <rect x="252" y="192" width="220" height="118" rx="14" class="svg-box" />
      <text x="362" y="217" text-anchor="middle" class="svg-tag">第二順位（429/503 接手）</text>
      <text x="362" y="242" text-anchor="middle" class="svg-title">Cerebras Inference</text>
      <text x="362" y="264" text-anchor="middle" class="svg-sub">每日 100 萬免費 Tokens</text>
      <rect x="270" y="274" width="184" height="24" rx="8" class="svg-pill" />
      <text x="362" y="290" text-anchor="middle" class="svg-pill-text">超高速長文摘要備援</text>

      <!-- Failover arrow 2 -> 3 -->
      <line x1="474" y1="250" x2="486" y2="250" stroke="#0ea5e9" stroke-width="2" marker-end="url(#fr-sky)" />

      <!-- Tier 3: Workers AI / Gemini -->
      <rect x="488" y="192" width="220" height="118" rx="14" class="svg-box" />
      <text x="598" y="217" text-anchor="middle" class="svg-tag">第三順位（邊緣／多模態）</text>
      <text x="598" y="242" text-anchor="middle" class="svg-title">Workers AI / Gemini</text>
      <text x="598" y="264" text-anchor="middle" class="svg-sub">10K Neurons / 原生看圖</text>
      <rect x="506" y="274" width="184" height="24" rx="8" class="svg-pill" />
      <text x="598" y="290" text-anchor="middle" class="svg-pill-text">免外部 Key 或多模態備援</text>

      <!-- Failover arrow 3 -> 4 -->
      <line x1="710" y1="250" x2="722" y2="250" stroke="#0ea5e9" stroke-width="2" marker-end="url(#fr-sky)" />

      <!-- Tier 4: Local Fallback / Ollama -->
      <rect x="724" y="192" width="220" height="118" rx="14" class="svg-box" stroke-dasharray="5 4" />
      <text x="834" y="217" text-anchor="middle" class="svg-tag">最終兜底（0 上限）</text>
      <text x="834" y="242" text-anchor="middle" class="svg-title">純本地檢索 / Ollama</text>
      <text x="834" y="264" text-anchor="middle" class="svg-sub">斷網仍顯示來源卡片</text>
      <rect x="742" y="274" width="184" height="24" rx="8" class="svg-pill" />
      <text x="834" y="290" text-anchor="middle" class="svg-pill-text">本機顯卡離線無 Token 上限</text>

      <!-- Bottom Caption -->
      <text x="480" y="336" text-anchor="middle" class="svg-sub">任一雲端 API 遇到 429 限流或 503 尖峰忙碌時自動無縫降級，確保網站知識雲與本機工作流穩定不中斷</text>
    </svg>
  </figure>
</template>

<style scoped>
.aurora-diagram-wrap {
  margin: 18px 0;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--aurora-card-border);
  background: var(--aurora-card-bg);
  overflow-x: auto;
}

.aurora-svg {
  width: 100%;
  min-width: 640px;
  height: auto;
  display: block;
}

.svg-box {
  fill: var(--aurora-surface-elevated);
  stroke: var(--aurora-card-border);
  stroke-width: 1.5;
}

.svg-box-highlight {
  fill: var(--aurora-surface-elevated);
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}

.svg-pill {
  fill: var(--vp-c-brand-soft);
}

.svg-pill-text {
  fill: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 600;
}

.svg-fix-pill {
  fill: rgba(16, 185, 129, 0.16);
  stroke: #10b981;
  stroke-width: 1;
}

.svg-fix-text {
  fill: var(--aurora-accent-emerald);
  font-size: 12px;
  font-weight: 700;
}

.svg-tag {
  fill: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 700;
}

.svg-title {
  fill: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 700;
}

.svg-sub {
  fill: var(--aurora-text-muted);
  font-size: 11.5px;
}

.svg-edge {
  fill: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 700;
}

.svg-bug {
  fill: var(--aurora-accent-rose);
  font-size: 12.5px;
  font-weight: 700;
}

.svg-note-bg {
  fill: var(--aurora-surface-elevated);
  stroke: var(--aurora-card-border);
  stroke-width: 1;
}

.svg-note-title {
  fill: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 700;
}
</style>
