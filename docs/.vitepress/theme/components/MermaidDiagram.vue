<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  code: string
}>()

const { isDark } = useData()
const svgHtml = ref('')
const errorMsg = ref('')
const decoded = decodeURIComponent(props.code)

let renderCounter = 0

async function renderDiagram() {
  if (typeof window === 'undefined') return
  try {
    const mermaid = (await import('mermaid')).default
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark.value ? 'dark' : 'default',
      securityLevel: 'loose',
    })
    renderCounter += 1
    const id = `aurora-mermaid-${Date.now()}-${renderCounter}-${Math.floor(Math.random() * 10000)}`
    const { svg } = await mermaid.render(id, decoded)
    svgHtml.value = svg
    errorMsg.value = ''
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : String(err)
  }
}

onMounted(() => {
  renderDiagram()
})

watch(isDark, () => {
  renderDiagram()
})
</script>

<template>
  <div class="aurora-mermaid-wrap">
    <div v-if="svgHtml && !errorMsg" class="aurora-mermaid-svg" v-html="svgHtml" />
    <pre v-else class="aurora-mermaid-fallback"><code>{{ decoded }}</code></pre>
  </div>
</template>

<style scoped>
.aurora-mermaid-wrap {
  margin: 18px 0;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--aurora-card-border);
  background: var(--aurora-card-bg);
  overflow-x: auto;
}

.aurora-mermaid-svg {
  display: flex;
  justify-content: center;
}

.aurora-mermaid-svg :deep(svg) {
  max-width: 100%;
  height: auto;
}

.aurora-mermaid-fallback {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.86rem;
  white-space: pre-wrap;
}
</style>

