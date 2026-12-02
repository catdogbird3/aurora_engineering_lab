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
          { text: '韌體開發技術筆記', link: '/platform/firmware-notes' },
          { text: 'Edge AI 研究週報', link: '/platform/edge-ai-weekly' },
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
            { text: '韌體開發技術筆記', link: '/platform/firmware-notes' },
            { text: 'Edge AI 研究週報', link: '/platform/edge-ai-weekly' },
            { text: 'AI 技術知識日報', link: '/platform/ai-daily' },
            { text: '個人技術作品集', link: '/platform/portfolio' },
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

