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
  description: 'AI 工程實戰教學、韌體開發技術筆記、Edge AI 研究週報與客製化學員講義平台',
  cleanUrls: true,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Aurora Engineering Lab',
    nav: [
      { text: '首頁', link: '/' },
      { text: 'AI 韌體實戰講義', link: '/courses/firmware-ai-workflow/' },
      {
        text: '平台專欄',
        items: [
          { text: '平台技術工作流', link: '/platform/' },
          { text: '韌體開發技術筆記 (21)', link: '/platform/firmware-notes' },
          { text: 'Edge AI 與研究筆記 (18)', link: '/platform/edge-ai-weekly' },
          { text: '開發環境與實戰案例 (19)', link: '/platform/dev-tools/' },
          { text: '演算法練功坊 (12)', link: '/platform/algorithms/' },
          { text: 'AI 技術知識日報', link: '/platform/ai-daily' },
          { text: '個人技術作品集', link: '/platform/portfolio' },
        ],
      },
    ],
    sidebar: {
      '/courses/firmware-ai-workflow/': [
        {
          text: '進階 AI 韌體工程實戰講義',
          items: [
            { text: '總覽：目標、架構與課表 (01–03)', link: '/courses/firmware-ai-workflow/' },
            { text: 'DEMO 1–2：ChatGPT、Codex 與 AGENTS.md (04–05)', link: '/courses/firmware-ai-workflow/01-chatgpt-codex' },
            { text: 'DEMO 3–4：Wi-Fi Driver Debug 與測試 (06–07)', link: '/courses/firmware-ai-workflow/02-wifi-debug-test' },
            { text: 'DEMO 5–7：遠端 SSH、編譯與交付 (08–10)', link: '/courses/firmware-ai-workflow/03-remote-build' },
            { text: 'DEMO 8 & 進階：Git、成熟度與履歷 (11–12, 15)', link: '/courses/firmware-ai-workflow/04-git-maturity-career' },
            { text: '課前準備、訊息與教學策略 (13–14, 16)', link: '/courses/firmware-ai-workflow/05-prep-and-strategy' },
          ],
        },
      ],
      '/platform/': [
        {
          text: 'Aurora Engineering Lab 平台工作流',
          items: [
            { text: '平台技術工作流與架構', link: '/platform/' },
            { text: 'AI 技術知識日報', link: '/platform/ai-daily' },
            { text: '個人技術作品集', link: '/platform/portfolio' },
          ],
        },
        {
          text: '韌體開發技術筆記 (21)',
          collapsed: true,
          items: [
            { text: '總覽索引', link: '/platform/firmware-notes' },
            { text: 'MIPI 與 Linux DRM 顯示時序', link: '/platform/firmware-notes/mipi-linux-drm' },
            { text: '觸控技術：CSD 與 CSX 解析', link: '/platform/firmware-notes/touch-csd-csx' },
            { text: 'NXP i.MX RT700 (VS Code)', link: '/platform/firmware-notes/nxp-imx-rt700-vscode' },
            { text: '樹莓派 5 輸出 1MHz 方波', link: '/platform/firmware-notes/rpi5-pwm-1mhz' },
            { text: 'volatile 與 static 詳解', link: '/platform/firmware-notes/c-volatile-static' },
            { text: '記憶體與緩衝區設定', link: '/platform/firmware-notes/memory-buffer-config' },
            { text: 'FreeRTOS：ISR → Queue → Task', link: '/platform/firmware-notes/freertos-isr-queue-task' },
            { text: 'Ring Buffer 與串列通訊匯流排', link: '/platform/firmware-notes/comm-interfaces-ringbuffer' },
            { text: 'Thread Synchronization', link: '/platform/firmware-notes/thread-synchronization' },
            { text: 'EX8.2 競態條件與 Mutex', link: '/platform/firmware-notes/race-condition-mutex' },
            { text: 'Zephyr k_work_queue 入門', link: '/platform/firmware-notes/zephyr-k-work-queue' },
            { text: 'Zephyr UART 控制 LED', link: '/platform/firmware-notes/zephyr-uart-led' },
            { text: 'Nuvoton ICP / ISP / IAP 差異', link: '/platform/firmware-notes/nuvoton-icp-isp-iap' },
            { text: 'Secure DFU Bootloader 教學', link: '/platform/firmware-notes/secure-dfu-bootloader' },
            { text: 'DAY1｜BLE 新手完全入門', link: '/platform/firmware-notes/ble-day1-intro' },
            { text: 'DAY2｜BLE 廣播型態', link: '/platform/firmware-notes/ble-day2-advertising' },
            { text: 'DAY3｜Bluetooth Address', link: '/platform/firmware-notes/ble-day3-address' },
            { text: 'DAY4｜BLE 封包結構', link: '/platform/firmware-notes/ble-day4-packet' },
            { text: 'BLE 低功耗連線新手教程', link: '/platform/firmware-notes/ble-connection-intro' },
            { text: 'nRF52832 建構 ANT+ 教學', link: '/platform/firmware-notes/nrf52832-ant-plus' },
            { text: 'nRF52832 燒錄教學', link: '/platform/firmware-notes/nrf52832-bootloader-flash' },
          ],
        },
        {
          text: 'Edge AI 與研究筆記 (18)',
          collapsed: true,
          items: [
            { text: '總覽索引', link: '/platform/edge-ai-weekly' },
            { text: 'OpenMV AE3 雙 NPU 實戰', link: '/platform/edge-ai/openmv-ae3-alif-npu' },
            { text: '英飛凌官方 Edge AI 課程導航', link: '/platform/edge-ai/infineon-edge-ai-course' },
            { text: '新唐 Endpoint AI 官方教學', link: '/platform/edge-ai/nuvoton-endpoint-ai' },
            { text: 'AI 新手大禮包', link: '/platform/edge-ai/ai-starter-pack' },
            { text: 'AI 實戰乾貨大禮包', link: '/platform/edge-ai/ai-practical-handbook' },
            { text: '40 個 AI 實戰提示詞', link: '/platform/edge-ai/ai-40-prompts' },
            { text: 'AI Coding IDE 三種工作模式', link: '/platform/edge-ai/ai-coding-ide-modes' },
            { text: 'AI Coding IDE 10 組提示詞', link: '/platform/edge-ai/ai-coding-ide-10-prompts' },
            { text: '機器如何「聽聲辨位」', link: '/platform/edge-ai/sound-localization-intro' },
            { text: '聽聲辨位：SALSA NIPD 版本', link: '/platform/edge-ai/sound-localization-salsa-nipd' },
            { text: '音訊系統訊號鏈 Signal Chain', link: '/platform/edge-ai/audio-signal-chain' },
            { text: 'DCASE 挑戰賽剖析 (2019-2025)', link: '/platform/edge-ai/dcase-2019-2025-review' },
            { text: '論文問題剖析與正規解法', link: '/platform/edge-ai/paper-critique-methodology' },
            { text: 'FPGA Crystal-Kyber 實現', link: '/platform/edge-ai/fpga-crystal-kyber' },
            { text: 'FFT 比 NTT 快之解決辦法', link: '/platform/edge-ai/kyber-fft-vs-ntt' },
            { text: 'Kyber 結合 HMAC 安全性', link: '/platform/edge-ai/kyber-hmac-security' },
            { text: '與 Crystal-Kyber 公版比較', link: '/platform/edge-ai/kyber-ref-comparison' },
            { text: 'Kyber-1024 泳道流程架構', link: '/platform/edge-ai/kyber-swimlane-architecture' },
          ],
        },
        {
          text: '開發環境與實戰案例 (19)',
          collapsed: true,
          items: [
            { text: '總覽索引', link: '/platform/dev-tools/' },
            { text: 'Docker 完整概念介紹', link: '/platform/dev-tools/docker-concepts' },
            { text: 'Docker 實戰新手村', link: '/platform/dev-tools/docker-hands-on' },
            { text: 'AWS 部署 IoT 新手教程', link: '/platform/dev-tools/aws-iot-tutorial' },
            { text: 'Miniforge 環境架設指南', link: '/platform/dev-tools/miniforge-setup' },
            { text: 'Conda 環境管理教學筆記', link: '/platform/dev-tools/conda-env-guide' },
            { text: 'Windows profile.ps1 使用指南', link: '/platform/dev-tools/windows-profile-ps1' },
            { text: 'Windows 封鎖隱私網站教學', link: '/platform/dev-tools/windows-hosts-privacy' },
            { text: '通用程式命名規則教學', link: '/platform/dev-tools/naming-conventions' },
            { text: 'C++ Vector 元素存取指南', link: '/platform/dev-tools/cpp-vector-access' },
            { text: 'C++ 回傳多個參數解法', link: '/platform/dev-tools/cpp-return-multiple-values' },
            { text: 'Tkinter 1｜版面配置教學', link: '/platform/dev-tools/tkinter-part1-layout' },
            { text: 'Tkinter 2｜元件設置教學', link: '/platform/dev-tools/tkinter-part2-widgets' },
            { text: 'Colab 圖片顯示中文技巧', link: '/platform/dev-tools/colab-chinese-plot' },
            { text: 'Typst tblr 套件快速上手', link: '/platform/dev-tools/typst-tblr-tables' },
            { text: 'App 開發人員面試問題', link: '/platform/dev-tools/app-interview-questions' },
            { text: '案例｜Python 壓縮圖片', link: '/platform/dev-tools/case-python-image-compress' },
            { text: '案例｜自動化表單訂飲料', link: '/platform/dev-tools/case-auto-drink-order' },
            { text: '案例｜Gmail 支出記錄自動化', link: '/platform/dev-tools/case-gmail-expense-tracker' },
            { text: '案例｜HTML PC 測試介面', link: '/platform/dev-tools/case-html-pc-test-tool' },
          ],
        },
        {
          text: '演算法練功坊 (12)',
          collapsed: true,
          items: [
            { text: '總覽索引', link: '/platform/algorithms/' },
            { text: 'Day 1｜Two Sum', link: '/platform/algorithms/day01-two-sum' },
            { text: 'Day 2｜Add Two Numbers', link: '/platform/algorithms/day02-add-two-numbers' },
            { text: 'Day 3｜Longest Substring', link: '/platform/algorithms/day03-longest-substring' },
            { text: 'Day 4｜Median of Two Sorted Arrays', link: '/platform/algorithms/day04-median-two-arrays' },
            { text: 'Day 5｜Longest Palindromic Substring', link: '/platform/algorithms/day05-longest-palindromic' },
            { text: 'Day 6｜Zigzag Conversion', link: '/platform/algorithms/day06-zigzag-conversion' },
            { text: 'Day 7｜Reverse Integer', link: '/platform/algorithms/day07-reverse-integer' },
            { text: 'Day 8｜String to Integer (atoi)', link: '/platform/algorithms/day08-string-to-integer' },
            { text: 'Day 9｜Palindrome Number', link: '/platform/algorithms/day09-palindrome-number' },
            { text: 'Day 10｜Regular Expression Matching', link: '/platform/algorithms/day10-regex-matching' },
            { text: 'Day 11｜Container With Most Water', link: '/platform/algorithms/day11-container-water' },
            { text: 'Day 12｜Integer to Roman', link: '/platform/algorithms/day12-integer-to-roman' },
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

