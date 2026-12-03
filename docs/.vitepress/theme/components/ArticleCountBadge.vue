<script setup lang="ts">
import { computed } from 'vue'
import { data as counts, type DomainCounts } from '../counts.data'

const props = withDefaults(
  defineProps<{
    domain: keyof DomainCounts
    unit?: string
    tone?: 'mint' | 'sky' | 'amber' | 'violet' | 'rose'
  }>(),
  {
    unit: '篇',
    tone: 'mint',
  }
)

const value = computed(() => counts[props.domain] ?? 0)
</script>

<template>
  <span class="aurora-auto-count-pill" :class="`tone-${tone}`">
    {{ value }} {{ unit }}
  </span>
</template>

<style scoped>
.aurora-auto-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px 9px;
  margin-left: 6px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.45;
  white-space: nowrap;
  vertical-align: middle;
  font-variant-numeric: tabular-nums;
  border: 1px solid transparent;
}

.tone-mint {
  background: rgba(20, 184, 166, 0.16);
  color: #0d9488;
  border-color: rgba(20, 184, 166, 0.35);
}
.dark .tone-mint {
  background: rgba(94, 234, 212, 0.16);
  color: #5eead4;
  border-color: rgba(94, 234, 212, 0.35);
}

.tone-sky {
  background: rgba(14, 165, 233, 0.16);
  color: #0284c7;
  border-color: rgba(14, 165, 233, 0.35);
}
.dark .tone-sky {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.35);
}

.tone-amber {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
  border-color: rgba(245, 158, 11, 0.35);
}
.dark .tone-amber {
  background: rgba(251, 191, 36, 0.16);
  color: #fcd34d;
  border-color: rgba(251, 191, 36, 0.35);
}

.tone-violet {
  background: rgba(139, 92, 246, 0.16);
  color: #6d28d9;
  border-color: rgba(139, 92, 246, 0.35);
}
.dark .tone-violet {
  background: rgba(167, 139, 250, 0.16);
  color: #c4b5fd;
  border-color: rgba(167, 139, 250, 0.35);
}

.tone-rose {
  background: rgba(244, 63, 94, 0.16);
  color: #be123c;
  border-color: rgba(244, 63, 94, 0.35);
}
.dark .tone-rose {
  background: rgba(251, 113, 133, 0.16);
  color: #fda4af;
  border-color: rgba(251, 113, 133, 0.35);
}
</style>

