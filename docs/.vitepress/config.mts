import { defineConfig, type DefaultTheme, type HeadConfig } from 'vitepress'
import { buildDomainSidebar, buildProjectItems, domainLabelWithBadge } from './sidebar-builder.mts'

function buildUnifiedCourseProjectsSidebar(active: 'starter' | 'course' | 'hgg' | 'a3c' | 'overview'): DefaultTheme.SidebarItem[] {
  return [
    {
      text: '← 返回平台總覽',
      link: '/platform/',
    },
    {
      text: 'AI 實戰講義',
      items: [
        { text: '📌 講義專案總覽與 GitHub 去重對照', link: '/platform/projects/' },
        {
          text: domainLabelWithBadge('🎁 Project 1：AI 新手大禮包', 'platform/edge-ai/01-ai-starter-pack', 'amber', '篇'),
          link: '/platform/edge-ai/01-ai-starter-pack/',
          collapsed: active !== 'starter',
          items: buildProjectItems('platform/edge-ai/01-ai-starter-pack', '導覽與建議學習路線', 'amber'),
        },
        {
          text: domainLabelWithBadge('🤖 Project 2：AI 韌體實戰與自動化', 'courses/firmware-ai-workflow', 'rose', '章', true),
          link: '/courses/firmware-ai-workflow/',
          collapsed: active !== 'course',
          items: buildProjectItems('courses/firmware-ai-workflow', '總覽：目標、架構與課表 (01–03)', 'rose'),
        },
        {
          text: domainLabelWithBadge('🖐️ Project 3：Edge AI 體感節奏遊戲', 'platform/projects/hand-gesture-game', 'sky', '頁', true),
          link: '/platform/projects/hand-gesture-game/',
          collapsed: active !== 'hgg',
          items: buildProjectItems('platform/projects/hand-gesture-game', '總覽：系統架構與技術原理', 'sky'),
        },
        {
          text: domainLabelWithBadge('🚗 Project 4：A3C 高速公路強化學習', 'platform/projects/a3c-highway-rl', 'violet', '頁', true),
          link: '/platform/projects/a3c-highway-rl/',
          collapsed: active !== 'a3c',
          items: buildProjectItems('platform/projects/a3c-highway-rl', '架構、模擬動畫與程式碼', 'violet'),
        },
      ],
    },
  ]
}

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
  sitemap: {
    hostname: 'https://catdogbird3.github.io/aurora_engineering_lab/',
  },
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return
    const siteBaseUrl = 'https://catdogbird3.github.io/aurora_engineering_lab/'
    const cleanPath = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const canonicalUrl = new URL(cleanPath, siteBaseUrl).toString()
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
    ]
    if (title) {
      head.push(['meta', { property: 'og:title', content: title }])
    }
    if (description) {
      head.push(['meta', { property: 'og:description', content: description }])
    }
    return head
  },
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
    ['link', { rel: 'icon', type: 'image/png', href: `${base}logo.png` }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Aurora Engineering Lab' }],
    ['meta', { property: 'og:title', content: 'Aurora Engineering Lab｜AI 工程實戰、韌體 BLE 與 Edge AI 知識庫' }],
    ['meta', { property: 'og:description', content: 'AI 工程實戰教學、韌體開發技術筆記、PSOC™ Edge / Nuvoton / OpenMV / SELD 研究與技術知識庫平台' }],
    ['meta', { property: 'og:image', content: 'https://catdogbird3.github.io/aurora_engineering_lab/aurora-scenery.jpg' }],
    ['meta', { name: 'keywords', content: 'Aurora Engineering Lab, Edge AI, 韌體工程, BLE, Zephyr, FreeRTOS, PSOC Edge, E84, SELD, AI 實戰' }],
    ['script', { type: 'application/ld+json' }, JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Aurora Engineering Lab',
      url: 'https://catdogbird3.github.io/aurora_engineering_lab/',
      description: 'AI 工程實戰教學、韌體開發技術筆記、Edge AI 研究與技術知識庫平台',
    })],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Noto+Sans+TC:wght@400;500;700;800&family=Quicksand:wght@600;700&family=Zen+Maru+Gothic:wght@500;700&display=swap' }],
  ],
  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'Aurora Engineering Lab',
    nav: [
      { text: '首頁', link: '/' },
      { text: 'AI 技術日報', link: '/platform/ai-daily' },
      { text: 'Edge AI 週報', link: '/platform/edge-ai-weekly' },
      { text: 'AI 實戰講義', link: '/platform/edge-ai/01-ai-starter-pack/' },
      {
        text: '知識專區',
        items: [
          {
            text: '五大領域知識庫',
            items: [
              { text: '🤖 AI 實戰講義', link: '/platform/edge-ai/01-ai-starter-pack/' },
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
          { text: '☕ 贊助支持', link: '/platform/donate' },
        ],
      },
    ],
    sidebar: {
      '/platform/edge-ai/01-ai-starter-pack/': buildUnifiedCourseProjectsSidebar('starter'),
      '/courses/firmware-ai-workflow/': buildUnifiedCourseProjectsSidebar('course'),
      '/platform/projects/hand-gesture-game/': buildUnifiedCourseProjectsSidebar('hgg'),
      '/platform/projects/a3c-highway-rl/': buildUnifiedCourseProjectsSidebar('a3c'),
      '/platform/projects/': buildUnifiedCourseProjectsSidebar('overview'),

      '/platform/firmware-notes/': buildDomainSidebar('platform/firmware-notes', '韌體與 BLE 藍牙工程', '/platform/', 'mint'),
      '/platform/edge-ai/': buildDomainSidebar('platform/edge-ai', 'Edge AI 與 SELD 聲學定位', '/platform/', 'sky'),
      '/platform/dev-tools/': buildDomainSidebar('platform/dev-tools', '開發環境與自動化案例', '/platform/', 'amber'),
      '/platform/algorithms/': buildDomainSidebar('platform/algorithms', '演算法練功坊', '/platform/', 'violet'),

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
          text: '五大領域知識庫',
          items: [
            {
              text: '<span class="aurora-sb-row"><span class="aurora-sb-name">🤖 AI 實戰講義</span><span class="aurora-sb-badge tone-rose">4 專案</span></span>',
              link: '/platform/edge-ai/01-ai-starter-pack/',
            },
            {
              text: domainLabelWithBadge('🔧 韌體與 BLE 藍牙工程', 'platform/firmware-notes', 'mint', '篇'),
              link: '/platform/firmware-notes/',
            },
            {
              text: domainLabelWithBadge('🎧 Edge AI 與 SELD 聲學定位', 'platform/edge-ai', 'sky', '篇'),
              link: '/platform/edge-ai/',
            },
            {
              text: domainLabelWithBadge('🛠️ 開發環境與自動化案例', 'platform/dev-tools', 'amber', '篇'),
              link: '/platform/dev-tools/',
            },
            {
              text: domainLabelWithBadge('🧩 演算法練功坊', 'platform/algorithms', 'violet', '篇'),
              link: '/platform/algorithms/',
            },
          ],
        },
        {
          text: '精選子專區直達',
          items: [
            {
              text: domainLabelWithBadge('🔵 BLE 藍牙與 ANT+ 專區', 'platform/firmware-notes/05-ble-and-ant', 'mint', '篇'),
              link: '/platform/firmware-notes/05-ble-and-ant/',
            },
            {
              text: domainLabelWithBadge('🎁 AI 新手大禮包', 'platform/edge-ai/01-ai-starter-pack', 'amber', '篇'),
              link: '/platform/edge-ai/01-ai-starter-pack/',
            },
            {
              text: domainLabelWithBadge('📡 SELD 音訊與聲學定位', 'platform/edge-ai/02-audio-seld', 'sky', '篇'),
              link: '/platform/edge-ai/02-audio-seld/',
            },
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
      message: 'Built with VitePress · Hosted on GitHub Pages · Contact: catdogbird3@gmail.com',
      copyright: 'Aurora Engineering Lab · 網站建立日期：2026-12-02',
    },
  },
})
