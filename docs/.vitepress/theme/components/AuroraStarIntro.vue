<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()
const visible = ref(false)
const fadingOut = ref(false)
const showTitle = ref(false)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let rafId = 0
let timerIds: number[] = []

interface Star {
  x: number
  y: number
  prevX: number
  prevY: number
  angle: number
  radius: number
  startRadius: number
  size: number
  speed: number
  color: string
  twinkleOffset: number
}

const COLORS = ['#ffffff', '#7dd3fc', '#5eead4', '#34d399', '#a5f3fc', '#fde68a']

function clearTimers() {
  for (const id of timerIds) {
    window.clearTimeout(id)
  }
  timerIds = []
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function dismiss() {
  if (!visible.value || fadingOut.value) return
  fadingOut.value = true
  const id = window.setTimeout(() => {
    visible.value = false
    fadingOut.value = false
    showTitle.value = false
    clearTimers()
  }, 550)
  timerIds.push(id)
}

function startAnimation() {
  if (typeof window === 'undefined') return
  clearTimers()
  visible.value = true
  fadingOut.value = false
  showTitle.value = false

  window.requestAnimationFrame(() => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = width / 2
    const cy = height / 2
    const maxDist = Math.hypot(cx, cy) * 1.15
    const starCount = width < 640 ? 110 : 180

    const stars: Star[] = Array.from({ length: starCount }, () => {
      const angle = Math.random() * Math.PI * 2
      const radius = (0.18 + Math.random() * 0.85) * maxDist
      const x = cx + Math.cos(angle) * radius
      const y = cy + Math.sin(angle) * radius
      return {
        x,
        y,
        prevX: x,
        prevY: y,
        angle,
        radius,
        startRadius: radius,
        size: 1.2 + Math.random() * 2.4,
        speed: 0.75 + Math.random() * 0.8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        twinkleOffset: Math.random() * Math.PI * 2,
      }
    })

    const startTime = performance.now()
    // Timeline (ms):
    // 0 - 650: starry sky drift & twinkle
    // 650 - 1650: spiral gravitational convergence to center
    // 1650 - 2350: aurora burst ring + title reveal
    // 2350+: fade out into site
    const tTitle = window.setTimeout(() => {
      showTitle.value = true
    }, 1450)
    const tEnd = window.setTimeout(() => {
      dismiss()
    }, 2550)
    timerIds.push(tTitle, tEnd)

    const render = (now: number) => {
      const elapsed = now - startTime
      ctx.fillStyle = elapsed < 650 ? 'rgba(7, 22, 30, 0.35)' : 'rgba(7, 22, 30, 0.22)'
      ctx.fillRect(0, 0, width, height)

      // Subtle background aurora mist
      const mistAlpha = Math.min(0.28, elapsed / 2400)
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxDist * 0.65)
      bgGrad.addColorStop(0, `rgba(20, 184, 166, ${mistAlpha})`)
      bgGrad.addColorStop(0.45, `rgba(56, 189, 248, ${mistAlpha * 0.55})`)
      bgGrad.addColorStop(1, 'rgba(7, 22, 30, 0)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      if (elapsed < 650) {
        // Phase 1: Twinkling starry field
        for (const s of stars) {
          s.angle += 0.0008 * s.speed
          s.x = cx + Math.cos(s.angle) * s.radius
          s.y = cy + Math.sin(s.angle) * s.radius
          const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 0.008 + s.twinkleOffset)
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
          ctx.fillStyle = s.color
          ctx.globalAlpha = twinkle
          ctx.fill()
        }
        ctx.globalAlpha = 1
      } else if (elapsed < 1680) {
        // Phase 2: All stars converge into the center with light streaks
        const p = Math.min(1, (elapsed - 650) / 1030)
        const eased = p * p * (3 - 2 * p)
        const pull = Math.pow(eased, 1.35)

        for (const s of stars) {
          s.prevX = s.x
          s.prevY = s.y
          s.angle += (0.015 + 0.04 * pull) * s.speed
          s.radius = Math.max(0, s.startRadius * (1 - pull))
          s.x = cx + Math.cos(s.angle) * s.radius
          s.y = cy + Math.sin(s.angle) * s.radius

          ctx.beginPath()
          ctx.moveTo(s.prevX, s.prevY)
          ctx.lineTo(s.x, s.y)
          ctx.strokeStyle = s.color
          ctx.lineWidth = s.size * (1 + pull * 0.8)
          ctx.lineCap = 'round'
          ctx.globalAlpha = 0.9
          ctx.stroke()
        }

        // Core convergence glow
        const coreR = 14 + pull * 65
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR)
        coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.2 + pull * 0.75})`)
        coreGrad.addColorStop(0.4, `rgba(94, 234, 212, ${0.15 + pull * 0.55})`)
        coreGrad.addColorStop(1, 'rgba(14, 165, 233, 0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = coreGrad
        ctx.beginPath()
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // Phase 3: Expansion shockwave ring & stardust bloom
        const b = Math.min(1, (elapsed - 1680) / 700)
        const easeOut = 1 - Math.pow(1 - b, 3)
        const ringR = 20 + easeOut * maxDist * 0.68

        ctx.beginPath()
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - b) * 0.85})`
        ctx.lineWidth = 4 * (1 - b) + 1
        ctx.stroke()

        const innerR = 10 + easeOut * maxDist * 0.42
        ctx.beginPath()
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - b) * 0.6})`
        ctx.lineWidth = 2.5 * (1 - b) + 0.5
        ctx.stroke()
      }

      if (visible.value) {
        rafId = requestAnimationFrame(render)
      }
    }

    rafId = requestAnimationFrame(render)
  })
}

function handleReplay() {
  startAnimation()
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') dismiss()
}

onMounted(() => {
  window.addEventListener('aurora-replay-intro', handleReplay)
  window.addEventListener('keydown', handleKeydown)

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  const p = route.path
  const isHome =
    p === '/' ||
    p === '/index.html' ||
    p.endsWith('/aurora_engineering_lab/') ||
    p.endsWith('/aurora_engineering_lab/index.html')
  const seenKey = 'aurora-star-intro-seen-v1'
  if (isHome && !sessionStorage.getItem(seenKey)) {
    sessionStorage.setItem(seenKey, '1')
    startAnimation()
  }
})

onBeforeUnmount(() => {
  clearTimers()
  if (typeof window !== 'undefined') {
    window.removeEventListener('aurora-replay-intro', handleReplay)
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="aurora-intro-overlay" :class="{ 'fade-out': fadingOut }">
      <canvas ref="canvasRef" class="aurora-intro-canvas" />

      <div class="aurora-intro-center" :class="{ show: showTitle }">
        <div class="aurora-intro-badge">✨ STARLIGHT CONVERGENCE ✨</div>
        <div class="aurora-intro-brand">Aurora Engineering Lab</div>
        <div class="aurora-intro-sub">AI 工程實戰 × 韌體系統實驗室</div>
      </div>

      <button type="button" class="aurora-intro-skip" @click="dismiss">
        略過動畫 ✕
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.aurora-intro-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #07161e;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.55s ease, transform 0.55s ease;
}

.aurora-intro-overlay.fade-out {
  opacity: 0;
  transform: scale(1.04);
  pointer-events: none;
}

.aurora-intro-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.aurora-intro-center {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px 28px;
  opacity: 0;
  transform: scale(0.86);
  transition: opacity 0.48s ease, transform 0.52s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.aurora-intro-center.show {
  opacity: 1;
  transform: scale(1);
}

.aurora-intro-badge {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #5eead4;
  border: 1px solid rgba(94, 234, 212, 0.45);
  background: rgba(20, 184, 166, 0.16);
  margin-bottom: 10px;
}

.aurora-intro-brand {
  display: inline-block;
  font-size: clamp(2rem, 5vw, 3.4rem);
  font-weight: 800;
  line-height: 1.35;
  padding: 0.12em 0.16em;
  letter-spacing: -0.02em;
  background: linear-gradient(125deg, #7dd3fc 10%, #5eead4 52%, #6ee7b7 95%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 24px rgba(45, 212, 191, 0.45));
}

.aurora-intro-sub {
  margin-top: 8px;
  font-size: clamp(0.95rem, 2.2vw, 1.2rem);
  color: #cbd5e1;
  font-weight: 600;
}

.aurora-intro-skip {
  position: fixed;
  top: 20px;
  right: 22px;
  z-index: 3;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(8px);
  color: #e2e8f0;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.aurora-intro-skip:hover {
  border-color: #5eead4;
  color: #5eead4;
}
</style>
