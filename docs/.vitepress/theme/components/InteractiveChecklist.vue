<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

export interface ChecklistItem {
  id: string
  label: string
  meta?: string
}

const props = defineProps<{
  storageKey: string
  title: string
  items: ChecklistItem[]
  totalLabel?: string
  copyButtonText?: string
  copyHeader?: string
}>()

const checkedIds = ref<string[]>([])
const copied = ref(false)

onMounted(() => {
  try {
    const saved = localStorage.getItem(props.storageKey)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        checkedIds.value = parsed
      }
    }
  } catch {
    checkedIds.value = []
  }
})

watch(
  checkedIds,
  (val) => {
    try {
      localStorage.setItem(props.storageKey, JSON.stringify(val))
    } catch {
      // Ignore storage quota / SSR issues
    }
  },
  { deep: true }
)

const completedCount = computed(() =>
  props.items.filter((item) => checkedIds.value.includes(item.id)).length
)

const progressPct = computed(() =>
  props.items.length === 0 ? 0 : Math.round((completedCount.value / props.items.length) * 100)
)

function toggle(id: string) {
  if (checkedIds.value.includes(id)) {
    checkedIds.value = checkedIds.value.filter((x) => x !== id)
  } else {
    checkedIds.value = [...checkedIds.value, id]
  }
}

function resetAll() {
  checkedIds.value = []
}

async function copyChecklist() {
  const header = props.copyHeader || props.title
  const lines = props.items.map((item) => {
    const mark = checkedIds.value.includes(item.id) ? 'x' : ' '
    const suffix = item.meta ? ` (${item.meta})` : ''
    return `- [${mark}] ${item.label}${suffix}`
  })
  const text = `${header}\n\n${lines.join('\n')}`
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="aurora-checklist">
    <div class="aurora-checklist-top">
      <div>
        <div class="aurora-checklist-title">{{ title }}</div>
        <div v-if="totalLabel" class="aurora-checklist-sub">{{ totalLabel }}</div>
      </div>
      <div class="aurora-checklist-counter">
        <span class="aurora-count-num">{{ completedCount }}/{{ items.length }}</span>
        <span class="aurora-count-pct">({{ progressPct }}%)</span>
      </div>
    </div>

    <div class="aurora-progress-track">
      <div class="aurora-progress-fill" :style="{ width: `${progressPct}%` }" />
    </div>

    <ul class="aurora-checklist-list">
      <li
        v-for="(item, idx) in items"
        :key="item.id"
        class="aurora-checklist-item"
        :class="{ done: checkedIds.includes(item.id) }"
        @click="toggle(item.id)"
      >
        <input
          type="checkbox"
          :checked="checkedIds.includes(item.id)"
          @click.stop="toggle(item.id)"
        />
        <span class="aurora-item-index">{{ String(idx + 1).padStart(2, '0') }}</span>
        <span class="aurora-item-label">{{ item.label }}</span>
        <span v-if="item.meta" class="aurora-item-meta">{{ item.meta }}</span>
      </li>
    </ul>

    <div class="aurora-checklist-actions">
      <button v-if="copyButtonText" type="button" class="aurora-btn-primary" @click="copyChecklist">
        {{ copied ? '已複製清單 ✓' : copyButtonText }}
      </button>
      <button type="button" class="aurora-btn-ghost" @click="resetAll">重設進度</button>
    </div>
  </div>
</template>

<style scoped>
.aurora-checklist {
  margin: 18px 0;
  padding: 18px 20px;
  border: 1px solid var(--aurora-card-border);
  border-radius: 12px;
  background: var(--aurora-card-bg);
}

.aurora-checklist-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 10px;
}

.aurora-checklist-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.aurora-checklist-sub {
  font-size: 0.85rem;
  color: var(--aurora-text-muted);
  margin-top: 2px;
}

.aurora-checklist-counter {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.aurora-count-num {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.aurora-count-pct {
  font-size: 0.85rem;
  color: var(--aurora-text-muted);
  margin-left: 4px;
}

.aurora-progress-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--aurora-card-border);
  overflow: hidden;
  margin-bottom: 14px;
}

.aurora-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #0ea5e9, #10b981);
  transition: width 0.25s ease;
}

.aurora-checklist-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.aurora-checklist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.aurora-checklist-item:hover {
  border-color: var(--vp-c-brand-1);
}

.aurora-checklist-item.done {
  opacity: 0.78;
}

.aurora-checklist-item.done .aurora-item-label {
  text-decoration: line-through;
}

.aurora-item-index {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  color: var(--aurora-text-muted);
}

.aurora-item-label {
  flex: 1;
  font-size: 0.93rem;
  color: var(--vp-c-text-1);
}

.aurora-item-meta {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.aurora-checklist-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.aurora-btn-primary {
  padding: 7px 14px;
  border-radius: 8px;
  border: none;
  background: var(--vp-c-brand-1);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.aurora-btn-primary:hover {
  opacity: 0.9;
}

.aurora-btn-ghost {
  padding: 7px 14px;
  border-radius: 8px;
  border: 1px solid var(--aurora-card-border);
  background: transparent;
  color: var(--aurora-text-muted);
  font-size: 0.85rem;
  cursor: pointer;
}

.aurora-btn-ghost:hover {
  border-color: var(--vp-c-text-1);
  color: var(--vp-c-text-1);
}
</style>

