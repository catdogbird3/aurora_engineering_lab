<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    badge?: string
    prompt: string
    buttonLabel?: string
  }>(),
  {
    badge: 'Prompt',
    buttonLabel: '複製',
  }
)

const copied = ref(false)

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(props.prompt)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = props.prompt
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}
</script>

<template>
  <div class="aurora-prompt-card">
    <div class="aurora-prompt-header">
      <div class="aurora-prompt-title-group">
        <span class="aurora-badge">{{ badge }}</span>
        <span class="aurora-prompt-title">{{ title }}</span>
      </div>
      <button type="button" class="aurora-copy-btn" :class="{ copied }" @click="copyPrompt">
        <span v-if="copied">已複製 ✓</span>
        <span v-else>{{ buttonLabel }}</span>
      </button>
    </div>
    <pre class="aurora-prompt-body"><code>{{ prompt }}</code></pre>
  </div>
</template>

<style scoped>
.aurora-prompt-card {
  margin: 18px 0;
  border: 1px solid var(--aurora-card-border);
  border-radius: 12px;
  background: var(--aurora-card-bg);
  overflow: hidden;
}

.aurora-prompt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
}

.aurora-prompt-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.aurora-prompt-title {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--vp-c-text-1);
}

.aurora-copy-btn {
  flex-shrink: 0;
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-brand-1);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.aurora-copy-btn:hover {
  background: var(--vp-c-brand-soft);
}

.aurora-copy-btn.copied {
  border-color: var(--aurora-accent-emerald);
  background: rgba(16, 185, 129, 0.12);
  color: var(--aurora-accent-emerald);
}

.aurora-prompt-body {
  margin: 0;
  padding: 16px 18px;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--vp-font-family-mono);
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--vp-c-text-1);
  background: transparent;
  overflow-x: auto;
}
</style>

