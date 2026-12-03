<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()
const siteUv = ref<number | null>(null)
const sitePv = ref<number | null>(null)
const pagePv = ref<number | null>(null)
const displayUv = ref(0)
const displayPv = ref(0)
const displayPagePv = ref(0)
const isFallback = ref(false)

function animateValue(targetRef: { value: number }, toVal: number) {
  const fromVal = targetRef.value
  if (fromVal === toVal) return
  const start = performance.now()
  const duration = 550
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - p, 3)
    targetRef.value = Math.round(fromVal + (toVal - fromVal) * eased)
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

function fallbackLocalCount(pathKey: string) {
  isFallback.value = true
  try {
    const totalKey = 'aurora-local-pv-v1'
    const pageKey = `aurora-local-page-${pathKey}`
    const uvKey = 'aurora-local-uv-v1'

    const nextPv = Number(localStorage.getItem(totalKey) || '0') + 1
    localStorage.setItem(totalKey, String(nextPv))

    const nextPage = Number(localStorage.getItem(pageKey) || '0') + 1
    localStorage.setItem(pageKey, String(nextPage))

    let uv = Number(localStorage.getItem(uvKey) || '0')
    if (!uv) {
      uv = 1
      localStorage.setItem(uvKey, '1')
    }

    siteUv.value = uv
    sitePv.value = nextPv
    pagePv.value = nextPage
    animateValue(displayUv, uv)
    animateValue(displayPv, nextPv)
    animateValue(displayPagePv, nextPage)
  } catch {
    siteUv.value = 1
    sitePv.value = 1
    pagePv.value = 1
    displayUv.value = 1
    displayPv.value = 1
    displayPagePv.value = 1
  }
}

async function fetchCounts() {
  if (typeof window === 'undefined') return
  const currentUrl = window.location.href.split('#')[0]
  try {
    const res = await fetch('https://events.vercount.one/api/v2/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: currentUrl }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const data = json?.data || json
    const uv = Math.max(1, Number(data?.site_uv ?? 1))
    const pv = Math.max(1, Number(data?.site_pv ?? 1))
    const page = Math.max(1, Number(data?.page_pv ?? 1))

    isFallback.value = false
    siteUv.value = uv
    sitePv.value = pv
    pagePv.value = page
    animateValue(displayUv, uv)
    animateValue(displayPv, pv)
    animateValue(displayPagePv, page)
  } catch {
    fallbackLocalCount(route.path)
  }
}

onMounted(() => {
  fetchCounts()
})

watch(
  () => route.path,
  () => {
    fetchCounts()
  }
)
</script>

<template>
  <div class="aurora-visitor-wrap">
    <div class="aurora-visitor-pill">
      <!-- Cute Mini Shima-enaga SVG -->
      <span class="aurora-bird-badge" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="24" height="24" fill="none">
          <circle cx="18" cy="19" r="12" fill="#ffffff" stroke="#14b8a6" stroke-width="2" />
          <circle cx="13.5" cy="17.5" r="1.7" fill="#0f172a" />
          <circle cx="22.5" cy="17.5" r="1.7" fill="#0f172a" />
          <ellipse cx="10.8" cy="20.5" rx="2.3" ry="1.4" fill="#fda4af" fill-opacity="0.75" />
          <ellipse cx="25.2" cy="20.5" rx="2.3" ry="1.4" fill="#fda4af" fill-opacity="0.75" />
          <path d="M16.6 19.5L18 21.5L19.4 19.5Z" fill="#f59e0b" />
          <path d="M27 25L33 22" stroke="#14b8a6" stroke-width="2.2" stroke-linecap="round" />
        </svg>
      </span>

      <span class="aurora-visitor-label">小雪雀訪客計數</span>

      <span class="aurora-visitor-sep" />

      <span class="aurora-stat">
        <span class="aurora-stat-k">來訪旅人</span>
        <strong class="aurora-stat-v">{{ siteUv === null ? '…' : displayUv.toLocaleString() }}</strong>
      </span>

      <span class="aurora-visitor-sep" />

      <span class="aurora-stat">
        <span class="aurora-stat-k">全站瀏覽</span>
        <strong class="aurora-stat-v">{{ sitePv === null ? '…' : displayPv.toLocaleString() }}</strong>
      </span>

      <span class="aurora-visitor-sep" />

      <span class="aurora-stat">
        <span class="aurora-stat-k">本頁足跡</span>
        <strong class="aurora-stat-v">{{ pagePv === null ? '…' : displayPagePv.toLocaleString() }}</strong>
      </span>
    </div>
  </div>
</template>

<style scoped>
.aurora-visitor-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  padding: 8px 20px 26px;
}

@media (min-width: 960px) {
  .aurora-visitor-wrap {
    padding-left: 24px;
  }
}
</style>

<style>
@media (min-width: 960px) {
  .Layout:has(.VPContent.has-sidebar) .aurora-visitor-wrap {
    padding-left: calc(var(--vp-sidebar-width) + 20px);
  }
}
</style>

<style scoped>

.aurora-visitor-pill {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 14px;
  padding: 10px 20px;
  border-radius: 999px;
  border: 2px solid var(--aurora-card-border);
  background: var(--aurora-card-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 24px -10px rgba(20, 184, 166, 0.28);
  font-size: 0.85rem;
}

.aurora-bird-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
}

.aurora-visitor-label {
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.aurora-visitor-sep {
  width: 1px;
  height: 14px;
  background: var(--aurora-card-border);
}

.aurora-stat {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}

.aurora-stat-k {
  font-size: 0.78rem;
  color: var(--aurora-text-muted);
}

.aurora-stat-v {
  font-variant-numeric: tabular-nums;
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

@media (max-width: 640px) {
  .aurora-visitor-pill {
    border-radius: 20px;
    padding: 12px 16px;
  }
  .aurora-visitor-sep {
    display: none;
  }
}
</style>

