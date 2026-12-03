<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as counts } from '../counts.data'

type ZoneCategory = 'all' | 'firmware' | 'ai' | 'tools'

interface ZoneCard {
  id: string
  category: Exclude<ZoneCategory, 'all'>
  tag: string
  emoji: string
  count: string
  title: string
  desc: string
  href: string
  cta: string
}

const zones = computed<ZoneCard[]>(() => [
  {
    id: 'ble',
    category: 'firmware',
    tag: 'BLE / ANT+',
    emoji: '🦋',
    count: `${counts.bleAndAnt} 篇`,
    title: 'BLE 藍牙無線通訊專區',
    desc: 'BLE Day 1–4 廣播型態、藍牙位址、封包結構、低功耗連線與 nRF52832 ANT+ 開發。',
    href: '/platform/firmware-notes/05-ble-and-ant/',
    cta: '飛進 BLE 專區 →',
  },
  {
    id: 'seld',
    category: 'ai',
    tag: 'AUDIO / SELD',
    emoji: '🎧',
    count: `${counts.audioSeld} 篇`,
    title: 'SELD 音訊與聲學定位專區',
    desc: '音訊訊號鏈、機器聽聲辨位、SALSA NIPD 與 DCASE 2019–2025 挑戰賽深度剖析。',
    href: '/platform/edge-ai/02-audio-seld/',
    cta: '聽聽 SELD 專區 →',
  },
  {
    id: 'ai-pack',
    category: 'ai',
    tag: 'AI PACK',
    emoji: '🎁',
    count: `${counts.aiStarterPack} 篇`,
    title: 'AI 新手大禮包（完整系列）',
    desc: '通用 AI 乾貨、AI Coding IDE 三種模式、英飛凌／新唐／Alif Edge AI 與 50 組提示詞。',
    href: '/platform/edge-ai/01-ai-starter-pack/',
    cta: '拆開大禮包 →',
  },
  {
    id: 'fw',
    category: 'firmware',
    tag: 'FIRMWARE',
    emoji: '🐾',
    count: `${counts.mcuAndC} 篇`,
    title: 'MCU、RTOS 與驅動開發',
    desc: 'MIPI DRM、CSD/CSX 觸控、FreeRTOS Queue、Zephyr、Mutex 與 Secure DFU Bootloader。',
    href: '/platform/firmware-notes/',
    cta: '探索韌體筆記 →',
  },
  {
    id: 'weekly',
    category: 'ai',
    tag: 'WEEKLY',
    emoji: '📰',
    count: '週報日曆',
    title: 'Edge AI 研究週報',
    desc: '專注多模態語音、MCU／NPU 部署評估與論文限制剖析，附日曆點選各期。',
    href: '/platform/edge-ai-weekly',
    cta: '開啟週報日曆 →',
  },
  {
    id: 'daily',
    category: 'ai',
    tag: 'DAILY',
    emoji: '🗓️',
    count: '每日更新',
    title: 'AI 技術知識日報',
    desc: '每日追蹤大模型、語音串流與機器人端 AI 動態，透過日曆一鍵點選日期閱讀。',
    href: '/platform/ai-daily',
    cta: '開啟日報日曆 →',
  },
  {
    id: 'hand-game',
    category: 'ai',
    tag: 'PROJECT · NPU',
    emoji: '🖐️',
    count: `${counts.handGestureGame} 頁`,
    title: 'Edge AI 雙手體感節奏遊戲',
    desc: 'Hailo-10H NPU 雙模型串聯、抗卡頓串流、VideoCore VII GPU 與去敏原始碼分章。',
    href: '/platform/projects/hand-gesture-game/',
    cta: '查看專案架構 →',
  },
  {
    id: 'auto',
    category: 'tools',
    tag: 'AUTOMATION',
    emoji: '🪄',
    count: `${counts.devTools} 篇`,
    title: '開發工具與自動化實戰案例',
    desc: 'Docker、Miniforge、HTML PC 測試介面、Gmail 記帳自動化與 Python 圖片壓縮工具。',
    href: '/platform/dev-tools/',
    cta: '看看小工具案例 →',
  },
])

const sampleRecommendations = [
  { title: 'ISR → 丟 Queue → Task 處理（FreeRTOS 新手教程）', tag: 'RTOS', href: '/platform/firmware-notes/02-c-rtos-concurrency/freertos-isr-queue-task' },
  { title: 'DAY1｜藍牙（BLE）新手完全入門指南', tag: 'BLE', href: '/platform/firmware-notes/05-ble-and-ant/01-ble-intro-day1-4/ble-day1-intro' },
  { title: '機器是怎麼聽聲辨位的 - SALSA NIPD 版本', tag: 'SELD', href: '/platform/edge-ai/02-audio-seld/sound-localization-salsa-nipd' },
  { title: '第 31 章｜OpenMV AE3：Alif 雙 NPU 視覺開發板實戰', tag: 'Edge AI', href: '/platform/edge-ai/01-ai-starter-pack/05-openmv-ae3-alif-npu' },
  { title: '案例分享－打造 PC Tool 測試系統介面 (HTML)', tag: 'Automation', href: '/platform/dev-tools/04-automation-cases/case-html-pc-test-tool' },
  { title: 'Edge AI 雙手體感節奏遊戲：Hailo-10H NPU + GPU 系統架構與原始碼', tag: 'Project', href: '/platform/projects/hand-gesture-game/' },
  { title: 'DEMO 3–4：Wi-Fi Driver Debug 與 Test Case 驗證', tag: 'AI Workflow', href: '/courses/firmware-ai-workflow/02-wifi-debug-test' },
]

const activeCategory = ref<ZoneCategory>('all')
const randomIndex = ref(0)
const courseDone = ref(0)
const precheckDone = ref(0)

onMounted(() => {
  try {
    const c = localStorage.getItem('aurora-firmware-instructor-progress-v1')
    if (c) courseDone.value = JSON.parse(c).length || 0
    const p = localStorage.getItem('aurora-firmware-precheck-v1')
    if (p) precheckDone.value = JSON.parse(p).length || 0
  } catch {
    // ignore
  }
})

const filteredZones = computed(() =>
  activeCategory.value === 'all'
    ? zones.value
    : zones.value.filter((z) => z.category === activeCategory.value)
)

const pickedNote = computed(() => sampleRecommendations[randomIndex.value])

function rollRandomNote() {
  let next = Math.floor(Math.random() * sampleRecommendations.length)
  if (next === randomIndex.value && sampleRecommendations.length > 1) {
    next = (next + 1) % sampleRecommendations.length
  }
  randomIndex.value = next
}

function replayStarIntro() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aurora-replay-intro'))
  }
}
</script>

<template>
  <div class="kawaii-showcase">
    <!-- Interactive Filter Tabs + Bento Grid -->
    <div class="kawaii-filter-bar">
      <button
        type="button"
        class="kawaii-pill"
        :class="{ active: activeCategory === 'all' }"
        @click="activeCategory = 'all'"
      >
        ✨ 全部專區 ({{ zones.length }})
      </button>
      <button
        type="button"
        class="kawaii-pill"
        :class="{ active: activeCategory === 'firmware' }"
        @click="activeCategory = 'firmware'"
      >
        🐾 韌體與 BLE
      </button>
      <button
        type="button"
        class="kawaii-pill"
        :class="{ active: activeCategory === 'ai' }"
        @click="activeCategory = 'ai'"
      >
        🎧 Edge AI / SELD 聲學定位
      </button>
      <button
        type="button"
        class="kawaii-pill"
        :class="{ active: activeCategory === 'tools' }"
        @click="activeCategory = 'tools'"
      >
        🪄 開發與自動化
      </button>
    </div>

    <div class="aurora-bento-grid">
      <a
        v-for="z in filteredZones"
        :key="z.id"
        class="aurora-bento-card"
        :href="withBase(z.href)"
      >
        <div>
          <div class="aurora-bento-top">
            <span class="aurora-bento-tag">{{ z.emoji }} {{ z.tag }}</span>
            <span class="aurora-bento-count">{{ z.count }}</span>
          </div>
          <div class="aurora-bento-title">{{ z.title }}</div>
          <div class="aurora-bento-desc">{{ z.desc }}</div>
        </div>
        <div class="aurora-bento-foot">{{ z.cta }}</div>
      </a>
    </div>

    <!-- Interactive Random Note Picker -->
    <div class="kawaii-lucky-box">
      <div class="kawaii-lucky-left">
        <span class="aurora-badge">🎲 今日隨機精選筆記 · {{ pickedNote.tag }}</span>
        <a :href="withBase(pickedNote.href)" class="kawaii-lucky-link">
          {{ pickedNote.title }} →
        </a>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="kawaii-roll-btn" @click="rollRandomNote">
          ✨ 換一篇靈感
        </button>
        <button type="button" class="kawaii-replay-btn" @click="replayStarIntro">
          🌌 重播星空開場
        </button>
      </div>
    </div>

    <!-- Clickable Interactive KPI Cards -->
    <div class="aurora-kpi-grid">
      <a class="aurora-kpi-card kawaii-kpi-link" :href="withBase('/platform/')">
        <div class="aurora-kpi-label">🌸 平台技術工作流 &amp; 筆記</div>
        <div class="aurora-kpi-value">{{ counts.totalAll }} 篇</div>
        <div class="aurora-kpi-sub">點擊查看完整架構、GitHub CI/CD 與管理台 →</div>
      </a>

      <a class="aurora-kpi-card kawaii-kpi-link" :href="withBase('/courses/firmware-ai-workflow/')">
        <div class="aurora-kpi-label">🎓 實戰課程進度 (即時讀取)</div>
        <div class="aurora-kpi-value">{{ courseDone }} / 8 堂</div>
        <div class="aurora-kpi-sub">點擊進入 140 min 實戰講義追蹤進度 →</div>
      </a>

      <a class="aurora-kpi-card kawaii-kpi-link" :href="withBase('/courses/firmware-ai-workflow/05-prep-and-strategy')">
        <div class="aurora-kpi-label">✅ 課前檢查清單進度</div>
        <div class="aurora-kpi-value">{{ precheckDone }} / 9 項</div>
        <div class="aurora-kpi-sub">點擊打開互動檢查清單與一鍵複製範本 →</div>
      </a>
    </div>
  </div>
</template>

<style scoped>
.kawaii-showcase {
  margin: 18px 0;
}

.kawaii-filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.kawaii-pill {
  padding: 7px 16px;
  border-radius: 999px;
  border: 2px solid var(--aurora-card-border);
  background: var(--aurora-card-bg);
  color: var(--vp-c-text-1);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.18s ease, background 0.18s ease;
}

.kawaii-pill:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-1);
}

.kawaii-pill.active {
  border-color: var(--vp-c-brand-1);
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(45, 212, 191, 0.22));
  color: var(--vp-c-brand-1);
}

.kawaii-lucky-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin: 22px 0;
  padding: 18px 22px;
  border-radius: 22px;
  border: 2px dashed var(--aurora-card-border);
  background: var(--aurora-card-bg);
}

.kawaii-lucky-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kawaii-lucky-link {
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--vp-c-text-1) !important;
  text-decoration: none !important;
}

.kawaii-lucky-link:hover {
  color: var(--vp-c-brand-1) !important;
}

.kawaii-roll-btn {
  padding: 9px 18px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6);
  color: #ffffff;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 18px -6px rgba(20, 184, 166, 0.45);
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.kawaii-roll-btn:hover {
  transform: translateY(-2px) scale(1.04);
}

.kawaii-replay-btn {
  padding: 9px 16px;
  border-radius: 999px;
  border: 2px solid var(--aurora-card-border);
  background: var(--aurora-surface-elevated);
  color: var(--vp-c-brand-1);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.2s ease;
}

.kawaii-replay-btn:hover {
  transform: translateY(-2px) scale(1.04);
  border-color: var(--vp-c-brand-1);
}

.kawaii-kpi-link {
  display: block;
  text-decoration: none !important;
  color: inherit !important;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.2s ease, box-shadow 0.2s ease;
}

.kawaii-kpi-link:hover {
  transform: translateY(-5px);
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 14px 28px -10px rgba(20, 184, 166, 0.35);
}
</style>

