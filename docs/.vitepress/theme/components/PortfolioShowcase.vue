<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(
  defineProps<{
    section: 'hero' | 'skills' | 'experience' | 'projects' | 'education' | 'awards'
  }>(),
  { section: 'hero' }
)

const lightboxSrc = ref('')
const lightboxAlt = ref('')

const LIGHTBOX_EVENT = 'aurora-portfolio-lightbox'

function openLightbox(relPath: string, alt: string) {
  const fullSrc = withBase(relPath)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LIGHTBOX_EVENT, { detail: { src: fullSrc, alt } }))
  }
}

function onLightboxEvent(ev: Event) {
  const detail = (ev as CustomEvent<{ src: string; alt: string }>).detail
  if (!detail?.src) return
  lightboxSrc.value = detail.src
  lightboxAlt.value = detail.alt || 'Preview'
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function closeLightbox() {
  lightboxSrc.value = ''
  lightboxAlt.value = ''
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && lightboxSrc.value) {
    closeLightbox()
  }
}

onMounted(() => {
  if (props.section === 'hero' && typeof window !== 'undefined') {
    window.addEventListener(LIGHTBOX_EVENT, onLightboxEvent)
    window.addEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (props.section === 'hero' && typeof window !== 'undefined') {
    window.removeEventListener(LIGHTBOX_EVENT, onLightboxEvent)
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
  }
})

const skillGroups = [
  {
    emoji: '🔧',
    title: 'Firmware / Embedded',
    accent: 'mint',
    items: [
      { name: 'C / C++', desc: '嵌入式架構設計、狀態機、錯誤處理與低功耗管理' },
      { name: 'Nordic nRF52 / nRF54 BLE', desc: 'Central / Peripheral、配對與綁定策略、連線穩定性調校' },
      { name: 'DFU / Secure Bootloader', desc: 'nrfutil 封包產生、hex merge、nrfjprog 燒錄驗證' },
      { name: '硬體通訊介面', desc: 'UART / CAN / ADC / GPIO / Timer 整合開發' },
    ],
  },
  {
    emoji: '🏭',
    title: 'Factory / Automation',
    accent: 'amber',
    items: [
      { name: '產線治具流程設計', desc: '測項順序規劃、站別狀態、旗標與生產追溯紀錄匯出' },
      { name: 'Python / PC Tool 工具化', desc: 'Tkinter GUI、通訊測試整合、HTML 測試控台與 Log / CSV 分析' },
    ],
  },
  {
    emoji: '🤖',
    title: 'System / Robotics / Edge AI PoC',
    accent: 'sky',
    items: [
      { name: 'Raspberry Pi + Docker', desc: '自動化部署、容器化邊緣推論與多感測測試環境' },
      { name: '熱像儀人形辨識 + LiDAR', desc: 'YOLOv8 影像推論與光達距離調校之多感測整合' },
      { name: '小車控制整合', desc: 'STM32 + 霍爾馬達 + IMU 陀螺儀控制與自動避障應用' },
    ],
  },
]

const experiences = [
  {
    company: '久鼎金屬 TranzX / JD Components',
    role: '韌體工程師',
    period: '2024/09 – 至今',
    project: '產品 / 專案：E-Dropper（BLE + 馬達控制 + 量產測試流程）',
    active: true,
    groups: [
      {
        title: '韌體與系統整合',
        color: 'mint',
        bullets: [
          '開發與維護 Nordic nRF BLE 韌體（Central / Peripheral），處理連線流程、配對綁定、回連策略與穩定性議題。',
          '建置 DFU / Bootloader 更新流程：封包產生、hex 合併與燒錄驗證。',
          '與馬達控制板整合：透過 UART / CAN 進行命令解析、狀態回報與感測資料讀取。',
        ],
      },
      {
        title: '產線與測試工具化',
        color: 'amber',
        bullets: [
          '規劃產線治具測試流程：測項設計、站別流程、旗標與追溯欄位定義。',
          '使用 Python / Tkinter 開發測試與記錄工具，協助產線測試流程標準化。',
        ],
      },
    ],
  },
  {
    company: '光聯科技',
    role: '電子工程師',
    period: '2018 – 2024/07',
    project: '顯示驅動與 8051 MCU 量產測試開發',
    active: false,
    groups: [
      {
        title: '核心職責與成果',
        color: 'sky',
        bullets: [
          '8051 MCU 電控與測試相關開發與治具整合。',
          'LCM 模組「點亮與測試」流程：測試驗證、異常排除與流程穩定化。',
          '協助測試模組與治具導入及標準化，提升可重複測試性與品質一致性。',
        ],
      },
    ],
  },
]

const projects = [
  {
    title: 'E-Dropper 量產級無線座管系統',
    subtitle: 'BLE + DFU / Bootloader + 馬達控制板整合',
    gif: '/portfolio/E_DROP.gif',
    tags: ['BLE', 'UART', 'CANBUS', 'Motor'],
    bullets: [
      'BLE 連線、綁定策略與低功耗穩定性調校',
      'UART / CAN 命令整合、狀態機設計與異常回復處理',
      '產線測項站別流程與追溯 Log 架構設計',
    ],
  },
  {
    title: '手機 APP 韌體更新整合（DFU + UART Bridge）',
    subtitle: 'APP 對 nRF52 DFU，並透過 UART Bridge 更新 M0A23EC1AC APROM',
    gif: '/portfolio/DFU_APP.gif',
    tags: ['BLE', 'Android APP', 'Secure DFU', 'UART Bridge'],
    bullets: [
      '手機 APP（Android）BLE 連線與 DFU 狀態／進度／錯誤回報整合',
      'nRF52 Secure DFU：封包管理、版本控管與更新完成驗證',
      'UART Bridge：nRF52 作為中繼轉發更新韌體至 M0A23EC1AC',
      'M0A23 APROM 更新：ISP/IAP 切換、分段寫入、CRC 校驗與失敗復原策略',
    ],
  },
  {
    title: 'Raspberry Pi 多感測 PoC：熱像儀人形辨識 + LiDAR',
    subtitle: '2025 Best AI Awards 智慧創新大賞入選作品',
    gif: '/portfolio/yolov8.gif',
    tags: ['Raspberry Pi', 'YOLOv8', 'Thermal + LiDAR', 'Edge AI'],
    bullets: [
      'Raspberry Pi 邊緣端多感測資料同步與即時運算整合',
      'YOLOv8 熱像儀影像人形目標偵測與 ROI 融合',
      'LiDAR 光達距離量測校準與空間深度對齊',
    ],
  },
  {
    title: 'STM32 + 光達智能小車整合專案',
    subtitle: 'STM32 嵌入式控制 + 光達自動避障與 IMU 應用',
    gif: '/portfolio/STM32_CAR.gif',
    tags: ['STM32', 'LiDAR', 'Motor', 'IMU'],
    bullets: [
      'STM32 嵌入式馬達驅動與霍爾編碼器閉迴路控制',
      '整合光達掃描與 IMU 姿態感測實現自動避障導航',
    ],
  },
  {
    title: 'Edge AI 雙手體感節奏遊戲（HandGestureGame）',
    subtitle: 'Hailo-10H NPU + VideoCore VII GPU + WebSocket 低延遲串流',
    gif: '/projects/hand-gesture-game/shot_playing.png',
    href: '/platform/projects/hand-gesture-game/',
    tags: ['Hailo-10H NPU', 'Raspberry Pi 5', 'OpenGL ES 2.0', 'WebSocket'],
    bullets: [
      'TCP_NODELAY + Drop-Oldest 雙執行緒串流解碼與 1.8s 主動重連看門狗',
      'Hailo-10H 雙模型串聯 (192x192 Palm → 224x224 21 Landmarks Affine 反投影)',
      'VideoCore VII GPU 紋理快取渲染，並附完整去敏架構文件與原始碼分章',
    ],
  },
]

const awards = [
  {
    badge: '🏆 碩士組佳作',
    title: '台灣管理學會 第十八屆 論文大賞',
    sub: 'AI 應用論文競賽｜碩士組 佳作論文獎',
    work: '作品：結合 ESRGAN 與 CycleGAN 之牙齒重建模擬與 GUI 視覺化系統設計',
    date: '114/08/24',
    media: [
      { src: '/portfolio/teeth.gif', alt: 'GUI Demo - Teeth Reconstruction', label: 'GUI DEMO' },
      { src: '/portfolio/MEITU_20250906_205500332.jpg', alt: '台灣管理學會論文大賞頒獎合影', label: 'AWARD PHOTO' },
    ],
  },
  {
    badge: '⭐ 入圍決賽',
    title: '2025 Best AI Awards 智慧創新大賞',
    sub: 'Finalist 入圍決賽（熱像儀 × LiDAR 多感測邊緣辨識系統）',
    work: '',
    date: '2025',
    media: [
      { src: '/portfolio/AI_POSTER.jpg', alt: '2025 Best AI Awards 技術海報', label: 'POSTER DEMO' },
      { src: '/portfolio/AI_award_teams.jpg', alt: '2025 Best AI Awards 團隊合影', label: 'TEAM PHOTO' },
    ],
  },
  {
    badge: '🥇 全國優等獎',
    title: '致理科技大學「致青春創未來」全國選拔大賽',
    sub: '2024 第七屆｜科技應用組 優等獎',
    work: '團隊／作品：AI 青春視界',
    date: '113/05/24',
    media: [],
  },
  {
    badge: '🚀 創業獎',
    title: '2024 興創競技場 創新創業競賽',
    sub: '潛力無限獎（創業獎）',
    work: '',
    date: '2024',
    media: [],
  },
  {
    badge: '📚 優秀作品收錄',
    title: '逢甲大學 優質學生報告資料庫',
    sub: '收錄專題：《即時語音辨識系統》',
    work: '',
    date: '大學專題',
    media: [],
  },
]
</script>

<template>
  <!-- HERO SECTION -->
  <div v-if="section === 'hero'" class="pf-wrap">
    <div class="pf-hero-grid">
      <div class="pf-hero-card pf-glass">
        <div class="pf-profile-top">
          <div class="pf-avatar-ring">
            <img
              :src="withBase('/portfolio/IMG20251231110705.jpg')"
              alt="文偉君 Wei Chun Wen"
              class="pf-avatar"
              loading="lazy"
            />
          </div>
          <div>
            <div class="pf-status-pill">
              <span class="pf-pulse-dot" />
              <span>Available for opportunities · 📍 台灣</span>
            </div>
            <div class="pf-name">文偉君 <span class="pf-name-en">Wei Chun Wen</span></div>
            <div class="pf-handle">Aurora · Firmware &amp; Edge AI Engineer</div>
          </div>
        </div>

        <p class="pf-headline">
          韌體工程師｜BLE・DFU/Bootloader・馬達控制整合・產線測試自動化
        </p>

        <p class="pf-summary">
          具備<strong>嵌入式韌體 ＋ 系統整合 ＋ 量產導向測試流程</strong>實戰經驗。擅長 Nordic nRF52 / nRF54 BLE 韌體開發（Central / Peripheral）、DFU / Bootloader 更新與封裝流程、UART / CAN 馬達控制板整合，以及 Python / AI Agent 工具化支援產線測試與自動化交付。
        </p>

        <div class="pf-quick-links">
          <a href="#core-skills" class="pf-chip-btn">🔧 核心技能</a>
          <a href="#experience" class="pf-chip-btn">💼 工作經歷</a>
          <a href="#projects" class="pf-chip-btn">🚀 精選專案 (GIF)</a>
          <a href="#education" class="pf-chip-btn">🎓 學歷實績</a>
          <a href="#awards" class="pf-chip-btn">🏆 獲獎紀錄</a>
        </div>
      </div>

      <div class="pf-code-card">
        <div class="pf-code-bar">
          <span class="pf-dot red" />
          <span class="pf-dot yellow" />
          <span class="pf-dot green" />
          <span class="pf-code-title">aurora.c — Engineer Profile</span>
        </div>
        <pre class="pf-code-pre"><code><span class="c-kw">#include</span> <span class="c-str">"nrf52.h"</span>
<span class="c-kw">#include</span> <span class="c-str">"ble_sdk.h"</span>

<span class="c-cmt">// Firmware Engineer Profile</span>
<span class="c-kw">typedef struct</span> {
    <span class="c-ty">char*</span> name;
    <span class="c-ty">char*</span> expertise[];
    <span class="c-ty">uint8_t</span> years_exp;
    <span class="c-ty">bool</span> available;
} engineer_t;

engineer_t aurora = {
    .name = <span class="c-str">"Wei Chun Wen"</span>,
    .expertise = {
        <span class="c-str">"BLE nRF52/54"</span>,
        <span class="c-str">"DFU/Bootloader"</span>,
        <span class="c-str">"Motor Control"</span>,
        <span class="c-str">"Factory Test"</span>
    },
    .years_exp = <span class="c-num">7</span>,
    .available = <span class="c-kw">true</span>
};</code></pre>
      </div>
    </div>

    <!-- Single Shared Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxSrc" class="pf-lightbox" @click.self="closeLightbox">
        <div class="pf-lightbox-panel" role="dialog" aria-modal="true" :aria-label="lightboxAlt">
          <button type="button" class="pf-lightbox-close" aria-label="Close" @click="closeLightbox">✕</button>
          <img :src="lightboxSrc" :alt="lightboxAlt" class="pf-lightbox-img" />
          <div class="pf-lightbox-caption">{{ lightboxAlt }}</div>
        </div>
      </div>
    </Teleport>
  </div>

  <!-- SKILLS SECTION -->
  <div v-else-if="section === 'skills'" class="pf-skills-grid">
    <div v-for="g in skillGroups" :key="g.title" class="pf-glass pf-skill-card" :data-accent="g.accent">
      <div class="pf-skill-head">
        <span class="pf-skill-emoji">{{ g.emoji }}</span>
        <span class="pf-skill-title">{{ g.title }}</span>
      </div>
      <div class="pf-skill-list">
        <div v-for="it in g.items" :key="it.name" class="pf-skill-item">
          <div class="pf-skill-name">{{ it.name }}</div>
          <div class="pf-skill-desc">{{ it.desc }}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- EXPERIENCE SECTION -->
  <div v-else-if="section === 'experience'" class="pf-timeline">
    <div v-for="exp in experiences" :key="exp.company" class="pf-tl-item">
      <div class="pf-tl-dot" :class="{ active: exp.active }" />
      <div class="pf-glass pf-tl-card">
        <div class="pf-tl-head">
          <div>
            <div class="pf-tl-company">{{ exp.company }}</div>
            <div class="pf-tl-role">{{ exp.role }}</div>
          </div>
          <span class="pf-period-badge">{{ exp.period }}</span>
        </div>
        <div class="pf-tl-project">{{ exp.project }}</div>
        <div class="pf-tl-groups">
          <div v-for="grp in exp.groups" :key="grp.title" class="pf-tl-group">
            <div class="pf-tl-group-title" :data-color="grp.color">{{ grp.title }}</div>
            <ul>
              <li v-for="b in grp.bullets" :key="b">{{ b }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- PROJECTS SECTION -->
  <div v-else-if="section === 'projects'" class="pf-projects-grid">
    <div v-for="p in projects" :key="p.title" class="pf-glass pf-project-card">
      <button
        type="button"
        class="pf-media-box"
        :title="`點擊放大預覽：${p.title}`"
        @click="openLightbox(p.gif, `${p.title} — ${p.subtitle}`)"
      >
        <img :src="withBase(p.gif)" alt="" class="pf-media-blur" aria-hidden="true" />
        <img :src="withBase(p.gif)" :alt="p.title" class="pf-media-main" loading="lazy" />
        <span class="pf-zoom-pill">🔍 點擊放大檢視</span>
      </button>
      <div class="pf-project-body">
        <div class="pf-tag-row">
          <span v-for="t in p.tags" :key="t" class="pf-tag">{{ t }}</span>
        </div>
        <div class="pf-project-title">{{ p.title }}</div>
        <div class="pf-project-sub">{{ p.subtitle }}</div>
        <ul class="pf-project-bullets">
          <li v-for="b in p.bullets" :key="b">{{ b }}</li>
        </ul>
        <a v-if="p.href" :href="withBase(p.href)" class="pf-chip-btn" style="margin-top: 12px;">
          📖 查看架構原理與去敏程式碼 →
        </a>
      </div>
    </div>
  </div>

  <!-- EDUCATION SECTION -->
  <div v-else-if="section === 'education'" class="pf-edu-grid">
    <div class="pf-glass pf-edu-card">
      <div class="pf-edu-head">
        <div class="pf-edu-badge mint">興</div>
        <div>
          <div class="pf-edu-school">國立中興大學</div>
          <div class="pf-edu-dept">電機工程學系 碩士在職專班 丁組（主修 IC 設計）</div>
          <div class="pf-edu-period">112/09 – 114/06</div>
        </div>
      </div>
      <div class="pf-edu-metrics">
        <div class="pf-metric">
          <div class="pf-metric-val">3.94</div>
          <div class="pf-metric-lbl">碩士班 GPA</div>
        </div>
        <div class="pf-metric">
          <div class="pf-metric-val">3 / 34</div>
          <div class="pf-metric-lbl">112 學年排名</div>
        </div>
      </div>
      <div class="pf-edu-note">
        <div><strong>碩士論文（93 分）：</strong>《結合 ESRGAN 與 CycleGAN 之牙齒重建模擬與 GUI 視覺化系統設計》</div>
        <div class="pf-edu-sub">🏆 AI 應用論文競賽｜碩士組 佳作論文獎</div>
      </div>
    </div>

    <div class="pf-glass pf-edu-card">
      <div class="pf-edu-head">
        <div class="pf-edu-badge sky">逢</div>
        <div>
          <div class="pf-edu-school">逢甲大學</div>
          <div class="pf-edu-dept">電子工程學系（IC Design Program）</div>
          <div class="pf-edu-period">101/08 – 105/07</div>
        </div>
      </div>
      <div class="pf-edu-metrics">
        <div class="pf-metric">
          <div class="pf-metric-val">3.1</div>
          <div class="pf-metric-lbl">累計 GPA</div>
        </div>
        <div class="pf-metric">
          <div class="pf-metric-val">31 / 115</div>
          <div class="pf-metric-lbl">全系排名</div>
        </div>
      </div>
      <div class="pf-edu-note">
        <div><strong>優秀作品收錄：</strong>《即時語音辨識系統》</div>
        <div class="pf-edu-sub">📚 收錄於逢甲大學優質學生報告資料庫</div>
      </div>
    </div>
  </div>

  <!-- AWARDS SECTION -->
  <div v-else-if="section === 'awards'" class="pf-awards-list">
    <div v-for="a in awards" :key="a.title" class="pf-glass pf-award-card">
      <div class="pf-award-head">
        <span class="pf-award-badge">{{ a.badge }}</span>
        <div class="pf-award-meta">
          <div class="pf-award-title">{{ a.title }}</div>
          <div class="pf-award-sub">{{ a.sub }}</div>
          <div v-if="a.work" class="pf-award-work">{{ a.work }}</div>
        </div>
        <span class="pf-award-date">{{ a.date }}</span>
      </div>

      <div v-if="a.media.length" class="pf-award-gallery">
        <button
          v-for="m in a.media"
          :key="m.src"
          type="button"
          class="pf-holo-thumb"
          :title="`點擊全螢幕檢視：${m.alt}`"
          @click="openLightbox(m.src, m.alt)"
        >
          <span class="pf-scan-beam" />
          <img :src="withBase(m.src)" alt="" class="pf-media-blur" aria-hidden="true" />
          <img :src="withBase(m.src)" :alt="m.alt" class="pf-media-main" loading="lazy" />
          <span class="pf-holo-label"><span class="pf-holo-dot" />{{ m.label }} · 🔍</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pf-glass {
  background: var(--aurora-card-bg);
  border: 1.5px solid var(--aurora-card-border);
  border-radius: 18px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 26px -14px rgba(13, 148, 136, 0.22);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.pf-glass:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 16px 32px -14px rgba(13, 148, 136, 0.3);
}

/* HERO */
.pf-hero-grid {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 18px;
  align-items: stretch;
  margin: 12px 0 8px;
}

@media (max-width: 900px) {
  .pf-hero-grid {
    grid-template-columns: 1fr;
  }
}

.pf-hero-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.pf-profile-top {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.pf-avatar-ring {
  width: 78px;
  height: 78px;
  border-radius: 999px;
  padding: 3px;
  background: linear-gradient(135deg, #0ea5e9, #14b8a6, #34d399);
  flex-shrink: 0;
  box-shadow: 0 8px 20px -6px rgba(20, 184, 166, 0.45);
}

.pf-avatar {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  object-fit: cover;
  display: block;
}

.pf-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--aurora-card-border);
  margin-bottom: 6px;
}

.pf-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.pf-name {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.25;
  color: var(--vp-c-text-1);
}

.pf-name-en {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(125deg, #0ea5e9, #14b8a6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.pf-handle {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.pf-headline {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.pf-summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.pf-quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pf-chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none !important;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--aurora-card-border);
  transition: all 0.18s ease;
}

.pf-chip-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

/* CODE WINDOW */
.pf-code-card {
  border-radius: 18px;
  overflow: hidden;
  background: #0c1821;
  border: 1.5px solid rgba(94, 234, 212, 0.28);
  box-shadow: 0 14px 30px -14px rgba(12, 24, 33, 0.55);
  display: flex;
  flex-direction: column;
}

.pf-code-bar {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(94, 234, 212, 0.14);
}

.pf-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
}
.pf-dot.red { background: #fb7185; }
.pf-dot.yellow { background: #fbbf24; }
.pf-dot.green { background: #34d399; }

.pf-code-title {
  margin-left: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: #9bd0cc;
}

.pf-code-pre {
  margin: 0 !important;
  padding: 14px 16px !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.55;
  color: #e6fffa;
  background: transparent !important;
  overflow-x: auto;
}
.c-kw { color: #7dd3fc; font-weight: 600; }
.c-ty { color: #5eead4; }
.c-str { color: #6ee7b7; }
.c-num { color: #fcd34d; }
.c-cmt { color: #7c9fa6; font-style: italic; }

/* SKILLS */
.pf-skills-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 12px 0;
}

@media (max-width: 960px) {
  .pf-skills-grid {
    grid-template-columns: 1fr;
  }
}

.pf-skill-card {
  padding: 18px;
}

.pf-skill-head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
}

.pf-skill-emoji {
  font-size: 20px;
}

.pf-skill-title {
  font-size: 15.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.pf-skill-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.pf-skill-item {
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  border: 1px solid rgba(20, 184, 166, 0.22);
}

.pf-skill-name {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.pf-skill-desc {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

/* TIMELINE */
.pf-timeline {
  position: relative;
  padding-left: 24px;
  margin: 14px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pf-timeline::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 8px;
  bottom: 8px;
  width: 2.5px;
  background: linear-gradient(180deg, #14b8a6, #0ea5e9);
  border-radius: 999px;
}

.pf-tl-item {
  position: relative;
}

.pf-tl-dot {
  position: absolute;
  left: -24px;
  top: 18px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #0ea5e9;
  border: 3px solid var(--vp-c-bg);
  box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.35);
}

.pf-tl-dot.active {
  background: #14b8a6;
  box-shadow: 0 0 12px rgba(20, 184, 166, 0.75);
}

.pf-tl-card {
  padding: 18px 20px;
}

.pf-tl-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
}

.pf-tl-company {
  font-size: 17.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.pf-tl-role {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.pf-period-badge {
  padding: 4px 11px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 700;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  border: 1px solid var(--aurora-card-border);
}

.pf-tl-project {
  margin: 8px 0 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.pf-tl-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}

.pf-tl-group {
  padding: 10px 13px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.pf-tl-group-title {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  margin-bottom: 6px;
}

.pf-tl-group ul {
  margin: 0;
  padding-left: 16px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* PROJECTS */
.pf-projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 12px 0;
}

@media (max-width: 820px) {
  .pf-projects-grid {
    grid-template-columns: 1fr;
  }
}

.pf-project-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.pf-media-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: none;
  padding: 0;
  background: #0b1820;
  cursor: zoom-in;
  display: block;
}

.pf-media-blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(18px);
  transform: scale(1.12);
  opacity: 0.38;
}

.pf-media-main {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.pf-zoom-pill {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 3;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: rgba(10, 22, 30, 0.72);
  color: #e6fffa;
  border: 1px solid rgba(94, 234, 212, 0.35);
  backdrop-filter: blur(6px);
}

.pf-project-body {
  padding: 16px 18px 18px;
}

.pf-tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.pf-tag {
  padding: 2px 9px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 700;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.pf-project-title {
  font-size: 16.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 4px;
}

.pf-project-sub {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  margin-bottom: 8px;
}

.pf-project-bullets {
  margin: 0;
  padding-left: 17px;
  font-size: 12.8px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* EDUCATION */
.pf-edu-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 12px 0;
}

@media (max-width: 820px) {
  .pf-edu-grid {
    grid-template-columns: 1fr;
  }
}

.pf-edu-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pf-edu-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pf-edu-badge {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
  flex-shrink: 0;
}

.pf-edu-badge.mint { background: linear-gradient(135deg, #14b8a6, #0ea5e9); }
.pf-edu-badge.sky { background: linear-gradient(135deg, #0ea5e9, #6366f1); }

.pf-edu-school {
  font-size: 17px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.pf-edu-dept {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.pf-edu-period {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.pf-edu-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.pf-metric {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.pf-metric-val {
  font-size: 21px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  line-height: 1.2;
}

.pf-metric-lbl {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.pf-edu-note {
  padding: 10px 13px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  font-size: 12.8px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.pf-edu-sub {
  margin-top: 4px;
  font-weight: 700;
  color: var(--aurora-accent-amber);
}

/* AWARDS */
.pf-awards-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 12px 0;
}

.pf-award-card {
  padding: 16px 18px;
}

.pf-award-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.pf-award-badge {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  background: linear-gradient(135deg, #fcd34d, #f59e0b);
  color: #102026;
  flex-shrink: 0;
}

.pf-award-meta {
  flex: 1 1 260px;
}

.pf-award-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.pf-award-sub {
  font-size: 13.5px;
  color: var(--vp-c-text-2);
  margin-top: 2px;
}

.pf-award-work {
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  margin-top: 3px;
}

.pf-award-date {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.pf-award-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

@media (max-width: 720px) {
  .pf-award-gallery {
    grid-template-columns: 1fr;
  }
}

.pf-holo-thumb {
  position: relative;
  height: 210px;
  border-radius: 14px;
  overflow: hidden;
  padding: 0;
  border: 1.5px solid rgba(20, 184, 166, 0.35);
  background: #0b1820;
  cursor: zoom-in;
  display: block;
}

.pf-holo-label {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 700;
  background: rgba(10, 22, 30, 0.72);
  color: #e6fffa;
  border: 1px solid rgba(94, 234, 212, 0.35);
  backdrop-filter: blur(6px);
}

.pf-holo-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #14b8a6;
  box-shadow: 0 0 8px #14b8a6;
}

.pf-scan-beam {
  position: absolute;
  left: -20%;
  width: 140%;
  height: 60px;
  top: -80px;
  z-index: 2;
  background: linear-gradient(to bottom, transparent, rgba(94, 234, 212, 0.22), transparent);
  pointer-events: none;
  transition: transform 0.8s ease;
}

.pf-holo-thumb:hover .pf-scan-beam {
  transform: translateY(310px);
}

/* LIGHTBOX */
.pf-lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(8, 20, 28, 0.84);
  backdrop-filter: blur(10px);
}

.pf-lightbox-panel {
  position: relative;
  max-width: min(1080px, 92vw);
  max-height: 90vh;
  border-radius: 18px;
  overflow: hidden;
  background: #0d1d26;
  border: 1.5px solid rgba(94, 234, 212, 0.35);
  box-shadow: 0 28px 60px -20px rgba(0, 0, 0, 0.65);
}

.pf-lightbox-img {
  display: block;
  max-width: 92vw;
  max-height: 80vh;
  width: auto;
  height: auto;
  object-fit: contain;
  margin: 0 auto;
}

.pf-lightbox-caption {
  padding: 10px 16px;
  text-align: center;
  font-size: 13.5px;
  font-weight: 700;
  color: #e6fffa;
  background: rgba(12, 28, 38, 0.92);
}

.pf-lightbox-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid rgba(94, 234, 212, 0.4);
  background: rgba(12, 28, 38, 0.82);
  color: #ffffff;
  font-size: 16px;
  cursor: pointer;
}
</style>
