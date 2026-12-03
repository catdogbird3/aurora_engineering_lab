<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

interface DigestEntry {
  date: string // YYYY-MM-DD
  year: number
  month: number // 1-12
  day: number // 1-31
  title: string
  id: string
  nodes: HTMLElement[]
}

const props = withDefaults(
  defineProps<{
    title: string
    kind?: 'daily' | 'weekly'
  }>(),
  {
    kind: 'daily',
  }
)

const route = useRoute()
const entries = ref<DigestEntry[]>([])
const viewYear = ref(2026)
const viewMonth = ref(12)
const selectedDate = ref<string | null>(null)
const showAll = ref(false)

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function scanDomEntries() {
  if (typeof document === 'undefined') return
  const docContainer = document.querySelector('.vp-doc > div') || document.querySelector('.vp-doc')
  if (!docContainer) return

  const children = Array.from(docContainer.children) as HTMLElement[]
  const found: DigestEntry[] = []
  let current: DigestEntry | null = null
  let inNonDateSection = false

  for (const el of children) {
    if (el.tagName === 'H2') {
      const rawText = (el.textContent || '').replace(/\u200B/g, '').trim()
      const m = rawText.match(/^(\d{4})-(\d{2})-(\d{2})/)
      if (m) {
        inNonDateSection = false
        current = {
          date: `${m[1]}-${m[2]}-${m[3]}`,
          year: Number(m[1]),
          month: Number(m[2]),
          day: Number(m[3]),
          title: rawText,
          id: el.id || '',
          nodes: [el],
        }
        found.push(current)
        continue
      } else {
        current = null
        inNonDateSection = true
        continue
      }
    }

    if (current && !inNonDateSection) {
      current.nodes.push(el)
    }
  }

  entries.value = found
  if (found.length > 0) {
    // Check URL hash first
    const hashId = decodeURIComponent((window.location.hash || '').replace(/^#/, ''))
    const hashEntry = hashId ? found.find((e) => e.id === hashId) : undefined
    const target = hashEntry || found[0]
    selectedDate.value = target.date
    viewYear.value = target.year
    viewMonth.value = target.month
  } else {
    selectedDate.value = null
  }
  applyVisibility()
}

function applyVisibility() {
  for (const entry of entries.value) {
    const visible = showAll.value || entry.date === selectedDate.value
    for (const node of entry.nodes) {
      node.style.display = visible ? '' : 'none'
    }
  }
}

onMounted(async () => {
  await nextTick()
  scanDomEntries()
})

watch(
  () => route.path,
  async () => {
    await nextTick()
    scanDomEntries()
  }
)

watch([selectedDate, showAll], () => {
  applyVisibility()
})

const entryByDate = computed(() => {
  const map = new Map<string, DigestEntry>()
  for (const e of entries.value) {
    if (!map.has(e.date)) map.set(e.date, e)
  }
  return map
})

const availableMonths = computed(() => {
  const seen = new Set<string>()
  const list: Array<{ key: string; year: number; month: number; label: string; count: number }> = []
  const counts = new Map<string, number>()
  for (const e of entries.value) {
    const k = `${e.year}-${String(e.month).padStart(2, '0')}`
    counts.set(k, (counts.get(k) || 0) + 1)
    if (!seen.has(k)) {
      seen.add(k)
      list.push({
        key: k,
        year: e.year,
        month: e.month,
        label: `${e.year}年${e.month}月`,
        count: 0,
      })
    }
  }
  for (const item of list) {
    item.count = counts.get(item.key) || 0
  }
  return list
})

const calendarCells = computed(() => {
  const firstDow = new Date(viewYear.value, viewMonth.value - 1, 1).getDay()
  const daysInMonth = new Date(viewYear.value, viewMonth.value, 0).getDate()
  const cells: Array<{ day: number | null; dateStr: string; entry?: DigestEntry }> = []

  for (let i = 0; i < firstDow; i++) {
    cells.push({ day: null, dateStr: '' })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${viewYear.value}-${String(viewMonth.value).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({
      day: d,
      dateStr,
      entry: entryByDate.value.get(dateStr),
    })
  }
  return cells
})

const selectedEntry = computed(() =>
  selectedDate.value ? entryByDate.value.get(selectedDate.value) : undefined
)

const selectedIndex = computed(() =>
  selectedDate.value ? entries.value.findIndex((e) => e.date === selectedDate.value) : -1
)

function prevMonth() {
  if (viewMonth.value === 1) {
    viewYear.value -= 1
    viewMonth.value = 12
  } else {
    viewMonth.value -= 1
  }
}

function nextMonth() {
  if (viewMonth.value === 12) {
    viewYear.value += 1
    viewMonth.value = 1
  } else {
    viewMonth.value += 1
  }
}

function jumpMonth(y: number, m: number) {
  viewYear.value = y
  viewMonth.value = m
}

function selectDate(entry: DigestEntry) {
  showAll.value = false
  selectedDate.value = entry.date
  viewYear.value = entry.year
  viewMonth.value = entry.month
}

function goPrevEntry() {
  if (selectedIndex.value < 0) return
  // entries are newest-first, so older = +1
  const nextIdx = selectedIndex.value + 1
  if (nextIdx < entries.value.length) {
    selectDate(entries.value[nextIdx])
  }
}

function goNextEntry() {
  if (selectedIndex.value <= 0) return
  selectDate(entries.value[selectedIndex.value - 1])
}

function toggleShowAll() {
  showAll.value = !showAll.value
}
</script>

<template>
  <div class="kawaii-cal-card">
    <div class="kawaii-cal-top">
      <div class="kawaii-cal-title-wrap">
        <span class="aurora-badge">
          {{ kind === 'weekly' ? '📰 週報日曆' : '🗓️ 日報日曆' }}
        </span>
        <span class="kawaii-cal-title">{{ title }}</span>
      </div>
      <div class="kawaii-cal-stats">
        <span class="kawaii-count-pill">已收錄 {{ entries.length }} 期</span>
        <button type="button" class="kawaii-mode-btn" @click="toggleShowAll">
          {{ showAll ? '聚焦單日閱讀' : '展開全部期數' }}
        </button>
      </div>
    </div>

    <!-- Month Quick Pills -->
    <div v-if="availableMonths.length > 0" class="kawaii-month-pills">
      <button
        v-for="m in availableMonths"
        :key="m.key"
        type="button"
        class="kawaii-m-pill"
        :class="{ active: viewYear === m.year && viewMonth === m.month }"
        @click="jumpMonth(m.year, m.month)"
      >
        {{ m.label }} ({{ m.count }})
      </button>
    </div>

    <!-- Calendar Header -->
    <div class="kawaii-cal-nav">
      <button type="button" class="kawaii-nav-arrow" @click="prevMonth" aria-label="上個月">‹</button>
      <div class="kawaii-cal-ym">{{ viewYear }} 年 {{ viewMonth }} 月</div>
      <button type="button" class="kawaii-nav-arrow" @click="nextMonth" aria-label="下個月">›</button>
    </div>

    <!-- Weekday Labels -->
    <div class="kawaii-cal-grid kawaii-weekdays">
      <div v-for="w in WEEKDAYS" :key="w" class="kawaii-wd">{{ w }}</div>
    </div>

    <!-- Days Grid -->
    <div class="kawaii-cal-grid">
      <template v-for="(cell, idx) in calendarCells" :key="idx">
        <div v-if="cell.day === null" class="kawaii-day-empty" />
        <button
          v-else-if="cell.entry"
          type="button"
          class="kawaii-day has-entry"
          :class="{ selected: !showAll && selectedDate === cell.dateStr }"
          :title="cell.entry.title"
          @click="selectDate(cell.entry)"
        >
          <span class="kawaii-day-num">{{ cell.day }}</span>
          <span class="kawaii-day-dot" />
        </button>
        <div v-else class="kawaii-day empty">
          <span>{{ cell.day }}</span>
        </div>
      </template>
    </div>

    <!-- Active Selection Bar -->
    <div v-if="selectedEntry && !showAll" class="kawaii-selected-bar">
      <div class="kawaii-selected-text">
        📌 目前顯示：<strong>{{ selectedEntry.title }}</strong>
      </div>
      <div class="kawaii-selected-actions">
        <button
          type="button"
          class="kawaii-step-btn"
          :disabled="selectedIndex >= entries.length - 1"
          @click="goPrevEntry"
        >
          ← 上一期
        </button>
        <button
          type="button"
          class="kawaii-step-btn"
          :disabled="selectedIndex <= 0"
          @click="goNextEntry"
        >
          下一期 →
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kawaii-cal-card {
  margin: 18px 0 26px;
  padding: 20px;
  border-radius: 24px;
  border: 2px solid var(--aurora-card-border);
  background: var(--aurora-card-bg);
  box-shadow: 0 12px 28px -14px rgba(20, 184, 166, 0.28);
}

.kawaii-cal-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.kawaii-cal-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.kawaii-cal-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.kawaii-cal-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kawaii-count-pill {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--aurora-text-muted);
}

.kawaii-mode-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1.5px solid var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-brand-1);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.kawaii-mode-btn:hover {
  background: var(--vp-c-brand-soft);
}

.kawaii-month-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.kawaii-m-pill {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1.5px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  color: var(--aurora-text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.kawaii-m-pill.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.kawaii-cal-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.kawaii-cal-ym {
  font-size: 1rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.kawaii-nav-arrow {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1.5px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  color: var(--vp-c-text-1);
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
}

.kawaii-nav-arrow:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.kawaii-cal-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}

.kawaii-weekdays {
  margin-bottom: 6px;
}

.kawaii-wd {
  text-align: center;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--aurora-text-muted);
  padding: 4px 0;
}

.kawaii-day-empty {
  height: 44px;
}

.kawaii-day {
  height: 44px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 0.88rem;
  font-weight: 600;
  position: relative;
}

.kawaii-day.empty {
  color: var(--aurora-text-muted);
  opacity: 0.35;
}

.kawaii-day.has-entry {
  border: 1.5px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.15s ease, background 0.15s ease;
}

.kawaii-day.has-entry:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.kawaii-day.has-entry.selected {
  border-color: transparent;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
  box-shadow: 0 6px 14px -4px rgba(20, 184, 166, 0.5);
}

.kawaii-day-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  margin-top: 2px;
  background: var(--vp-c-brand-2);
}

.kawaii-day.has-entry.selected .kawaii-day-dot {
  background: #ffffff;
}

.kawaii-selected-bar {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--aurora-surface-elevated);
  border: 1.5px solid var(--aurora-card-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.kawaii-selected-text {
  font-size: 0.9rem;
  color: var(--vp-c-text-1);
}

.kawaii-selected-actions {
  display: flex;
  gap: 8px;
}

.kawaii-step-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1.5px solid var(--aurora-card-border);
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.kawaii-step-btn:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.kawaii-step-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
</style>

