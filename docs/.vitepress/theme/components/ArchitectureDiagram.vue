<script setup lang="ts">
defineProps<{
  kind: 'system' | 'state-machine' | 'delivery' | 'maturity' | 'platform-workflow'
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
      <text x="116" y="56" text-anchor="middle" class="svg-tag">1. 內容與程式來源</text>
      <text x="116" y="82" text-anchor="middle" class="svg-title">Markdown + Labs</text>
      <rect x="34" y="102" width="164" height="32" rx="8" class="svg-pill" />
      <text x="116" y="122" text-anchor="middle" class="svg-pill-text">docs/ 講義與專欄</text>
      <rect x="34" y="142" width="164" height="32" rx="8" class="svg-pill" />
      <text x="116" y="162" text-anchor="middle" class="svg-pill-text">labs/ 實戰 C 原始碼</text>
      <text x="116" y="200" text-anchor="middle" class="svg-sub">&lt;&lt;&lt; 單一來源同步引用</text>

      <line x1="218" y1="126" x2="250" y2="126" stroke="#0ea5e9" stroke-width="2.5" marker-end="url(#pw-sky)" />

      <!-- Step 2: VitePress Build -->
      <rect x="254" y="28" width="204" height="196" rx="14" class="svg-box" />
      <text x="356" y="56" text-anchor="middle" class="svg-tag">2. 互動前端與建置</text>
      <text x="356" y="82" text-anchor="middle" class="svg-title">VitePress + Vue 3</text>
      <rect x="272" y="102" width="168" height="32" rx="8" class="svg-pill" />
      <text x="356" y="122" text-anchor="middle" class="svg-pill-text">SVG 圖表 / 互動元件</text>
      <rect x="272" y="142" width="168" height="32" rx="8" class="svg-pill" />
      <text x="356" y="162" text-anchor="middle" class="svg-pill-text">全站本機關鍵字搜尋</text>
      <text x="356" y="200" text-anchor="middle" class="svg-sub">localStorage 記憶學習進度</text>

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

      <!-- Step 4: Hosting & Automation -->
      <rect x="738" y="28" width="166" height="196" rx="14" class="svg-box" />
      <text x="821" y="56" text-anchor="middle" class="svg-tag">4. 線上網站與擴充</text>
      <text x="821" y="82" text-anchor="middle" class="svg-title">GitHub Pages</text>
      <rect x="754" y="102" width="134" height="32" rx="8" class="svg-fix-pill" />
      <text x="821" y="122" text-anchor="middle" class="svg-fix-text">HTTPS 全球發布</text>
      <rect x="754" y="142" width="134" height="32" rx="8" class="svg-pill" />
      <text x="821" y="162" text-anchor="middle" class="svg-pill-text">AI 日報自動同步</text>
      <text x="821" y="200" text-anchor="middle" class="svg-sub">零伺服器維運成本</text>

      <!-- Bottom Strip -->
      <rect x="16" y="242" width="888" height="50" rx="10" class="svg-note-bg" />
      <text x="460" y="264" text-anchor="middle" class="svg-note-title">Git-Driven Documentation &amp; AI Automation Pipeline</text>
      <text x="460" y="282" text-anchor="middle" class="svg-sub">人工撰寫、Codex 協作或 Gmail Apps Script 呼叫 GitHub API 寫入 Markdown → 自動編譯成靜態網站並上線</text>
    </svg>

    <!-- 4. AI Maturity Levels -->
    <svg
      v-else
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
