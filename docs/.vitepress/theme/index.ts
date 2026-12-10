import DefaultTheme from 'vitepress/theme'
import { useData, type Theme } from 'vitepress'
import { h } from 'vue'
import PromptCard from './components/PromptCard.vue'
import InteractiveChecklist from './components/InteractiveChecklist.vue'
import ArchitectureDiagram from './components/ArchitectureDiagram.vue'
import TestDemoCompare from './components/TestDemoCompare.vue'
import MermaidDiagram from './components/MermaidDiagram.vue'
import HomeInteractiveShowcase from './components/HomeInteractiveShowcase.vue'
import DigestCalendar from './components/DigestCalendar.vue'
import AuroraStarIntro from './components/AuroraStarIntro.vue'
import AuroraBackdrop from './components/AuroraBackdrop.vue'
import VisitorCounter from './components/VisitorCounter.vue'
import PortfolioShowcase from './components/PortfolioShowcase.vue'
import ArticleCountBadge from './components/ArticleCountBadge.vue'
import RagAssistant from './components/RagAssistant.vue'
import DonateShowcase from './components/DonateShowcase.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    const { page } = useData()
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => [h(AuroraBackdrop), h(AuroraStarIntro)],
      'layout-bottom': () => [h(VisitorCounter), h(RagAssistant)],
      // Outside the issue body so adding or hiding an issue cannot hide the calendar.
      'doc-before': () => page.value.relativePath === 'platform/ai-daily.md'
        ? h(DigestCalendar, { title: 'AI 技術知識日報日曆', kind: 'daily' })
        : page.value.relativePath === 'platform/edge-ai-weekly.md'
          ? h(DigestCalendar, { title: 'Edge AI 研究週報日曆', kind: 'weekly' })
          : null,
    })
  },
  enhanceApp({ app }) {
    app.component('PromptCard', PromptCard)
    app.component('InteractiveChecklist', InteractiveChecklist)
    app.component('ArchitectureDiagram', ArchitectureDiagram)
    app.component('TestDemoCompare', TestDemoCompare)
    app.component('MermaidDiagram', MermaidDiagram)
    app.component('HomeInteractiveShowcase', HomeInteractiveShowcase)
    app.component('DigestCalendar', DigestCalendar)
    app.component('AuroraStarIntro', AuroraStarIntro)
    app.component('AuroraBackdrop', AuroraBackdrop)
    app.component('VisitorCounter', VisitorCounter)
    app.component('PortfolioShowcase', PortfolioShowcase)
    app.component('ArticleCountBadge', ArticleCountBadge)
    app.component('RagAssistant', RagAssistant)
    app.component('DonateShowcase', DonateShowcase)
  },
} satisfies Theme
