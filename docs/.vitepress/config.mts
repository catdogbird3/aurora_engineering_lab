import { defineConfig } from 'vitepress'

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || ''
const base =
  process.env.VITEPRESS_BASE ||
  (process.env.GITHUB_ACTIONS && repoName && !repoName.endsWith('.github.io')
    ? `/${repoName}/`
    : '/')

export default defineConfig({
  base,
  lang: 'zh-TW',
  title: 'Aurora Engineering Lab',
  description: 'AI 工程實戰教學、韌體開發技術筆記、Edge AI 研究週報與技術知識庫平台',
  cleanUrls: true,
  lastUpdated: false,
  markdown: {
    config(md) {
      const defaultFence = md.renderer.rules.fence?.bind(md.renderer.rules)
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token.info.trim().toLowerCase() === 'mermaid') {
          return `<MermaidDiagram code="${encodeURIComponent(token.content)}" />\n`
        }
        return defaultFence ? defaultFence(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options)
      }
    },
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Aurora Engineering Lab',
    nav: [
      { text: '首頁', link: '/' },
      { text: 'AI 韌體講義', link: '/courses/firmware-ai-workflow/' },
      { text: '韌體工程', link: '/platform/firmware-notes/' },
      { text: 'Edge AI & 研究', link: '/platform/edge-ai/' },
      { text: '開發與案例', link: '/platform/dev-tools/' },
      { text: '演算法', link: '/platform/algorithms/' },
      {
        text: '平台與日報',
        items: [
          { text: '平台技術工作流', link: '/platform/' },
          { text: 'AI 技術知識日報', link: '/platform/ai-daily' },
          { text: '個人技術作品集', link: '/platform/portfolio' },
        ],
      },
    ],
    sidebar: {
      '/courses/firmware-ai-workflow/': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: '進階 AI 韌體工程實戰講義',
          items: [
            { text: '總覽：目標、架構與課表 (01–03)', link: '/courses/firmware-ai-workflow/' },
            { text: 'DEMO 1–2：ChatGPT、Codex 與 AGENTS.md', link: '/courses/firmware-ai-workflow/01-chatgpt-codex' },
            { text: 'DEMO 3–4：Wi-Fi Driver Debug 與測試', link: '/courses/firmware-ai-workflow/02-wifi-debug-test' },
            { text: 'DEMO 5–7：遠端 SSH、編譯與交付', link: '/courses/firmware-ai-workflow/03-remote-build' },
            { text: 'DEMO 8 & 進階：Git、成熟度與履歷', link: '/courses/firmware-ai-workflow/04-git-maturity-career' },
            { text: '課前準備、訊息與教學策略', link: '/courses/firmware-ai-workflow/05-prep-and-strategy' },
          ],
        },
      ],

      '/platform/firmware-notes/': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: '韌體開發技術筆記（21 篇）',
          items: [
            { text: '📌 韌體筆記根目錄總覽', link: '/platform/firmware-notes/' },
            {
              text: 'MCU、顯示與驅動開發 (4)',
              collapsed: false,
              items: [
                { text: 'MIPI 與 Linux DRM 顯示時序', link: '/platform/firmware-notes/mipi-linux-drm' },
                { text: '觸控技術：CSD 與 CSX 解析', link: '/platform/firmware-notes/touch-csd-csx' },
                { text: 'NXP i.MX RT700 (VS Code)', link: '/platform/firmware-notes/nxp-imx-rt700-vscode' },
                { text: '樹莓派 5 輸出 1MHz 方波', link: '/platform/firmware-notes/rpi5-pwm-1mhz' },
              ],
            },
            {
              text: 'C 語言、RTOS 與多執行緒 (6)',
              collapsed: false,
              items: [
                { text: 'volatile 與 static 詳解', link: '/platform/firmware-notes/c-volatile-static' },
                { text: '記憶體與緩衝區設定', link: '/platform/firmware-notes/memory-buffer-config' },
                { text: 'Ring Buffer 與串列通訊匯流排', link: '/platform/firmware-notes/comm-interfaces-ringbuffer' },
                { text: 'FreeRTOS：ISR → Queue → Task', link: '/platform/firmware-notes/freertos-isr-queue-task' },
                { text: 'Thread Synchronization', link: '/platform/firmware-notes/thread-synchronization' },
                { text: 'EX8.2 競態條件與 Mutex', link: '/platform/firmware-notes/race-condition-mutex' },
              ],
            },
            {
              text: 'Zephyr / nRF Connect SDK (2)',
              collapsed: false,
              items: [
                { text: 'EX5｜UART 控制 LED', link: '/platform/firmware-notes/zephyr-uart-led' },
                { text: 'EX7-3｜k_work_queue 入門', link: '/platform/firmware-notes/zephyr-k-work-queue' },
              ],
            },
            {
              text: 'Bootloader 與燒錄架構 (3)',
              collapsed: false,
              items: [
                { text: 'Nuvoton ICP / ISP / IAP 差異', link: '/platform/firmware-notes/nuvoton-icp-isp-iap' },
                { text: 'Secure DFU Bootloader 教學', link: '/platform/firmware-notes/secure-dfu-bootloader' },
                { text: 'nRF52832 燒錄教學 (BL/App/SD)', link: '/platform/firmware-notes/nrf52832-bootloader-flash' },
              ],
            },
            {
              text: 'BLE 藍牙與 ANT+ 無線通訊 (6)',
              collapsed: false,
              items: [
                { text: 'DAY1｜BLE 新手完全入門', link: '/platform/firmware-notes/ble-day1-intro' },
                { text: 'DAY2｜BLE 廣播型態', link: '/platform/firmware-notes/ble-day2-advertising' },
                { text: 'DAY3｜Bluetooth Address', link: '/platform/firmware-notes/ble-day3-address' },
                { text: 'DAY4｜BLE 封包結構', link: '/platform/firmware-notes/ble-day4-packet' },
                { text: 'BLE 低功耗連線新手教程', link: '/platform/firmware-notes/ble-connection-intro' },
                { text: 'nRF52832 建構 ANT+ 教學', link: '/platform/firmware-notes/nrf52832-ant-plus' },
              ],
            },
          ],
        },
      ],

      '/platform/edge-ai/': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: 'Edge AI 與研究筆記（18 篇）',
          items: [
            { text: '📌 Edge AI 根目錄總覽', link: '/platform/edge-ai/' },
            {
              text: 'Edge AI 開發板與原廠課程 (3)',
              collapsed: false,
              items: [
                { text: '第 16 章｜英飛凌 Edge AI 課程', link: '/platform/edge-ai/infineon-edge-ai-course' },
                { text: '第 21 章｜新唐 Endpoint AI 教學', link: '/platform/edge-ai/nuvoton-endpoint-ai' },
                { text: '第 31 章｜OpenMV AE3 雙 NPU 實戰', link: '/platform/edge-ai/openmv-ae3-alif-npu' },
              ],
            },
            {
              text: 'AI 工具、Coding IDE 與 Prompt (5)',
              collapsed: false,
              items: [
                { text: 'AI 新手大禮包（書目導覽）', link: '/platform/edge-ai/ai-starter-pack' },
                { text: 'AI 實戰乾貨大禮包', link: '/platform/edge-ai/ai-practical-handbook' },
                { text: '40 個 AI 實戰提示詞', link: '/platform/edge-ai/ai-40-prompts' },
                { text: '第 25 章｜AI Coding IDE 三種模式', link: '/platform/edge-ai/ai-coding-ide-modes' },
                { text: 'AI Coding IDE 10 組工程提示詞', link: '/platform/edge-ai/ai-coding-ide-10-prompts' },
              ],
            },
            {
              text: '音訊與聲學事件定位 SELD (4)',
              collapsed: false,
              items: [
                { text: '音訊系統訊號鏈 Signal Chain', link: '/platform/edge-ai/audio-signal-chain' },
                { text: '機器如何「聽聲辨位」', link: '/platform/edge-ai/sound-localization-intro' },
                { text: '聽聲辨位：SALSA NIPD 版本', link: '/platform/edge-ai/sound-localization-salsa-nipd' },
                { text: 'DCASE 挑戰賽剖析 (2019–2025)', link: '/platform/edge-ai/dcase-2019-2025-review' },
              ],
            },
            {
              text: '密碼學硬體與論文研究 Kyber (6)',
              collapsed: false,
              items: [
                { text: '論文問題剖析與正規解法', link: '/platform/edge-ai/paper-critique-methodology' },
                { text: '基於 FPGA 之 Crystal-Kyber 實現', link: '/platform/edge-ai/fpga-crystal-kyber' },
                { text: 'FFT 比 NTT 快之解決辦法', link: '/platform/edge-ai/kyber-fft-vs-ntt' },
                { text: '為何 CRYSTALS-Kyber 結合 HMAC 更安全', link: '/platform/edge-ai/kyber-hmac-security' },
                { text: '與 Crystal-Kyber 公版比較', link: '/platform/edge-ai/kyber-ref-comparison' },
                { text: 'Kyber-1024 泳道流程架構', link: '/platform/edge-ai/kyber-swimlane-architecture' },
              ],
            },
          ],
        },
      ],

      '/platform/dev-tools/': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: '開發環境與實戰案例（19 篇）',
          items: [
            { text: '📌 開發工具根目錄總覽', link: '/platform/dev-tools/' },
            {
              text: '容器化與雲端 IoT (3)',
              collapsed: false,
              items: [
                { text: 'Docker 完整概念介紹', link: '/platform/dev-tools/docker-concepts' },
                { text: 'Docker 實戰新手村', link: '/platform/dev-tools/docker-hands-on' },
                { text: 'AWS 部署 IoT 新手教程', link: '/platform/dev-tools/aws-iot-tutorial' },
              ],
            },
            {
              text: 'Python 環境與 Windows 工具 (4)',
              collapsed: false,
              items: [
                { text: 'Miniforge 環境架設指南', link: '/platform/dev-tools/miniforge-setup' },
                { text: 'Conda 環境管理教學筆記', link: '/platform/dev-tools/conda-env-guide' },
                { text: 'Windows profile.ps1 使用指南', link: '/platform/dev-tools/windows-profile-ps1' },
                { text: 'Windows 封鎖隱私網站教學', link: '/platform/dev-tools/windows-hosts-privacy' },
              ],
            },
            {
              text: 'C++、GUI 與文件排版 (8)',
              collapsed: false,
              items: [
                { text: '通用程式命名規則教學', link: '/platform/dev-tools/naming-conventions' },
                { text: 'C++ Vector 元素存取指南', link: '/platform/dev-tools/cpp-vector-access' },
                { text: 'C++ 回傳多個參數解法', link: '/platform/dev-tools/cpp-return-multiple-values' },
                { text: 'Tkinter 1｜版面配置教學', link: '/platform/dev-tools/tkinter-part1-layout' },
                { text: 'Tkinter 2｜元件設置教學', link: '/platform/dev-tools/tkinter-part2-widgets' },
                { text: 'Colab 圖片顯示中文技巧', link: '/platform/dev-tools/colab-chinese-plot' },
                { text: 'Typst tblr 套件快速上手', link: '/platform/dev-tools/typst-tblr-tables' },
                { text: 'App 開發人員面試問題', link: '/platform/dev-tools/app-interview-questions' },
              ],
            },
            {
              text: '自動化工具實戰案例 (4)',
              collapsed: false,
              items: [
                { text: '案例｜Python 壓縮圖片', link: '/platform/dev-tools/case-python-image-compress' },
                { text: '案例｜自動化表單訂飲料', link: '/platform/dev-tools/case-auto-drink-order' },
                { text: '案例｜Gmail 支出記錄自動化', link: '/platform/dev-tools/case-gmail-expense-tracker' },
                { text: '案例｜打造 HTML PC 測試介面', link: '/platform/dev-tools/case-html-pc-test-tool' },
              ],
            },
          ],
        },
      ],

      '/platform/algorithms/': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: '演算法練功坊（12 篇）',
          items: [
            { text: '📌 演算法根目錄總覽', link: '/platform/algorithms/' },
            {
              text: '陣列、雜湊與雙指標 (3)',
              collapsed: false,
              items: [
                { text: 'Day 1｜Two Sum', link: '/platform/algorithms/day01-two-sum' },
                { text: 'Day 4｜Median of Two Sorted Arrays', link: '/platform/algorithms/day04-median-two-arrays' },
                { text: 'Day 11｜Container With Most Water', link: '/platform/algorithms/day11-container-water' },
              ],
            },
            {
              text: '鏈結串列與字串處理 (8)',
              collapsed: false,
              items: [
                { text: 'Day 2｜Add Two Numbers', link: '/platform/algorithms/day02-add-two-numbers' },
                { text: 'Day 3｜Longest Substring', link: '/platform/algorithms/day03-longest-substring' },
                { text: 'Day 5｜Longest Palindromic Substring', link: '/platform/algorithms/day05-longest-palindromic' },
                { text: 'Day 6｜Zigzag Conversion', link: '/platform/algorithms/day06-zigzag-conversion' },
                { text: 'Day 7｜Reverse Integer', link: '/platform/algorithms/day07-reverse-integer' },
                { text: 'Day 8｜String to Integer (atoi)', link: '/platform/algorithms/day08-string-to-integer' },
                { text: 'Day 9｜Palindrome Number', link: '/platform/algorithms/day09-palindrome-number' },
                { text: 'Day 12｜Integer to Roman', link: '/platform/algorithms/day12-integer-to-roman' },
              ],
            },
            {
              text: '動態規劃 (1)',
              collapsed: false,
              items: [
                { text: 'Day 10｜Regular Expression Matching', link: '/platform/algorithms/day10-regex-matching' },
              ],
            },
          ],
        },
      ],

      '/platform/': [
        {
          text: 'Aurora Engineering Lab 平台根目錄',
          items: [
            { text: '平台技術工作流', link: '/platform/' },
            { text: 'AI 技術知識日報', link: '/platform/ai-daily' },
            { text: '個人技術作品集', link: '/platform/portfolio' },
          ],
        },
        {
          text: '知識庫與課程分區入口',
          items: [
            { text: '🤖 進階 AI 韌體工程實戰講義', link: '/courses/firmware-ai-workflow/' },
            { text: '🔧 韌體開發技術筆記（21 篇）', link: '/platform/firmware-notes/' },
            { text: '📡 Edge AI 與研究筆記（18 篇）', link: '/platform/edge-ai/' },
            { text: '🛠️ 開發環境與實戰案例（19 篇）', link: '/platform/dev-tools/' },
            { text: '🧩 演算法練功坊（12 篇）', link: '/platform/algorithms/' },
          ],
        },
      ],
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜尋講義與筆記',
            buttonAriaLabel: '搜尋講義與筆記',
          },
          modal: {
            noResultsText: '找不到相關內容',
            resetButtonTitle: '清除搜尋條件',
            footer: {
              selectText: '選擇',
              navigateText: '切換',
              closeText: '關閉',
            },
          },
        },
      },
    },
    outline: {
      level: [2, 3],
      label: '本頁目錄',
    },
    docFooter: {
      prev: '上一章',
      next: '下一章',
    },
    darkModeSwitchLabel: '深淺色切換',
    lightModeSwitchTitle: '切換至淺色模式',
    darkModeSwitchTitle: '切換至深色模式',
    sidebarMenuLabel: '章節導覽',
    returnToTopLabel: '回到頂部',
    footer: {
      message: 'Built with VitePress · Hosted on GitHub Pages · NT$0 Open-Source Stack',
      copyright: 'Aurora Engineering Lab',
    },
  },
})
