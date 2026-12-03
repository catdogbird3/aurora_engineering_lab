import { defineConfig } from 'vitepress'
import { buildDomainSidebar } from './sidebar-builder.mts'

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
  description: 'AI 工程實戰教學、韌體開發技術筆記、Edge AI 研究與技術知識庫平台',
  cleanUrls: true,
  lastUpdated: false,
  markdown: {
    math: true,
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
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Noto+Sans+TC:wght@400;500;700;800&family=Quicksand:wght@600;700&family=Zen+Maru+Gothic:wght@500;700&display=swap' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Aurora Engineering Lab',
    nav: [
      { text: '首頁', link: '/' },
      { text: 'AI 技術日報', link: '/platform/ai-daily' },
      { text: 'Edge AI 週報', link: '/platform/edge-ai-weekly' },
      { text: 'AI 韌體講義', link: '/courses/firmware-ai-workflow/' },
      {
        text: '知識專區',
        items: [
          {
            text: '五大領域知識庫',
            items: [
              { text: '🤖 進階 AI 韌體實戰講義', link: '/courses/firmware-ai-workflow/' },
              { text: '🔧 韌體與 BLE 藍牙工程', link: '/platform/firmware-notes/' },
              { text: '🎧 Edge AI 與 SELD 聲學定位', link: '/platform/edge-ai/' },
              { text: '🛠️ 開發環境與自動化案例', link: '/platform/dev-tools/' },
              { text: '🧩 演算法練功坊 (Day 1–12)', link: '/platform/algorithms/' },
            ],
          },
          {
            text: '熱門子專區直達',
            items: [
              { text: '🔵 BLE 藍牙與 ANT+ 專區', link: '/platform/firmware-notes/05-ble-and-ant/' },
              { text: '🎁 AI 新手大禮包（系列）', link: '/platform/edge-ai/01-ai-starter-pack/' },
              { text: '📡 SELD 音訊與聲學定位專區', link: '/platform/edge-ai/02-audio-seld/' },
            ],
          },
        ],
      },
      {
        text: '平台與作品',
        items: [
          { text: '平台技術工作流', link: '/platform/' },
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

      '/platform/firmware-notes/': buildDomainSidebar('platform/firmware-notes', '韌體與 BLE 藍牙工程'),
      '/platform/edge-ai/': buildDomainSidebar('platform/edge-ai', 'Edge AI 與 SELD 聲學定位'),
      '/platform/dev-tools/': buildDomainSidebar('platform/dev-tools', '開發環境與自動化案例'),
      '/platform/algorithms/': buildDomainSidebar('platform/algorithms', '演算法練功坊'),

      '/platform/ai-daily': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: 'AI 技術知識日報',
          items: [
            { text: '🗓️ 日報日曆與全文檢視', link: '/platform/ai-daily' },
          ],
        },
      ],

      '/platform/edge-ai-weekly': [
        {
          text: '← 返回平台總覽',
          link: '/platform/',
        },
        {
          text: 'Edge AI 研究週報',
          items: [
            { text: '📰 週報日曆與全文檢視', link: '/platform/edge-ai-weekly' },
          ],
        },
      ],

      '/platform/': [
        {
          text: 'Aurora Engineering Lab 平台根目錄',
          items: [
            { text: '平台技術工作流', link: '/platform/' },
            { text: '個人技術作品集', link: '/platform/portfolio' },
          ],
        },
        {
          text: '獨立週報／日報專區',
          items: [
            { text: '🗓️ AI 技術知識日報', link: '/platform/ai-daily' },
            { text: '📰 Edge AI 研究週報', link: '/platform/edge-ai-weekly' },
          ],
        },
        {
          text: '五大領域知識庫（獨立分區）',
          items: [
            { text: '🤖 進階 AI 韌體實戰講義', link: '/courses/firmware-ai-workflow/' },
            { text: '🔧 韌體與 BLE 藍牙工程 (21 篇)', link: '/platform/firmware-notes/' },
            { text: '🎧 Edge AI 與 SELD 聲學定位 (11 篇)', link: '/platform/edge-ai/' },
            { text: '🛠️ 開發環境與自動化案例 (19 篇)', link: '/platform/dev-tools/' },
            { text: '🧩 演算法練功坊 (12 篇)', link: '/platform/algorithms/' },
          ],
        },
        {
          text: '精選子專區直達',
          items: [
            { text: '🔵 BLE 藍牙與 ANT+ 專區', link: '/platform/firmware-notes/05-ble-and-ant/' },
            { text: '🎁 AI 新手大禮包（系列）', link: '/platform/edge-ai/01-ai-starter-pack/' },
            { text: '📡 SELD 音訊與聲學定位專區', link: '/platform/edge-ai/02-audio-seld/' },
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
      copyright: 'Aurora Engineering Lab · 網站建立日期：2026-12-02',
    },
  },
})
