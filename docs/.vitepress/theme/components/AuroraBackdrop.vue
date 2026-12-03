<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { isDark } = useData()
const auroraCanvasRef = ref<HTMLCanvasElement | null>(null)
const snowCanvasRef = ref<HTMLCanvasElement | null>(null)
const parallaxX = ref(0)
const parallaxY = ref(0)

let rafId = 0
let targetMouseX = 0
let targetMouseY = 0
let mouseX = 0
let mouseY = 0
let cleanupFn: (() => void) | null = null

const sceneryUrl = computed(() => withBase('/aurora-scenery.jpg'))
const sceneryStyle = computed(() => ({
  backgroundImage: `url("${sceneryUrl.value}")`,
  transform: `translate3d(${parallaxX.value.toFixed(2)}px, ${parallaxY.value.toFixed(2)}px, 0) scale(1.05)`,
}))

interface SnowFlake {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  swayPhase: number
  swayAmp: number
  alpha: number
}

interface CurtainSpec {
  baseY: number
  amp: number
  freq1: number
  freq2: number
  speed: number
  height: number
  cBottom: string
  cMid: string
  cTop: string
  depth: number
}

const DARK_CURTAINS: CurtainSpec[] = [
  {
    baseY: 0.24,
    amp: 0.085,
    freq1: 2.1,
    freq2: 4.3,
    speed: 0.34,
    height: 0.34,
    cBottom: 'rgba(94, 234, 212, 0.44)',
    cMid: 'rgba(20, 184, 166, 0.24)',
    cTop: 'rgba(14, 165, 233, 0)',
    depth: 18,
  },
  {
    baseY: 0.32,
    amp: 0.075,
    freq1: 1.7,
    freq2: 3.6,
    speed: -0.28,
    height: 0.38,
    cBottom: 'rgba(56, 189, 248, 0.38)',
    cMid: 'rgba(52, 211, 153, 0.2)',
    cTop: 'rgba(56, 189, 248, 0)',
    depth: 28,
  },
  {
    baseY: 0.19,
    amp: 0.06,
    freq1: 2.8,
    freq2: 5.1,
    speed: 0.44,
    height: 0.28,
    cBottom: 'rgba(167, 243, 208, 0.36)',
    cMid: 'rgba(45, 212, 191, 0.18)',
    cTop: 'rgba(167, 243, 208, 0)',
    depth: 12,
  },
]

const LIGHT_CURTAINS: CurtainSpec[] = [
  {
    baseY: 0.22,
    amp: 0.08,
    freq1: 2.0,
    freq2: 4.1,
    speed: 0.32,
    height: 0.34,
    cBottom: 'rgba(20, 184, 166, 0.22)',
    cMid: 'rgba(56, 189, 248, 0.13)',
    cTop: 'rgba(56, 189, 248, 0)',
    depth: 16,
  },
  {
    baseY: 0.3,
    amp: 0.07,
    freq1: 1.6,
    freq2: 3.4,
    speed: -0.25,
    height: 0.36,
    cBottom: 'rgba(56, 189, 248, 0.2)',
    cMid: 'rgba(52, 211, 153, 0.11)',
    cTop: 'rgba(52, 211, 153, 0)',
    depth: 24,
  },
]

function onPointerMove(e: PointerEvent) {
  if (typeof window === 'undefined') return
  targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2
  targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2
}

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const aCanvas = auroraCanvasRef.value
  const sCanvas = snowCanvasRef.value
  if (!aCanvas || !sCanvas) return
  const aCtx = aCanvas.getContext('2d')
  const sCtx = sCanvas.getContext('2d')
  if (!aCtx || !sCtx) return

  let w = 0
  let h = 0
  let aw = 0
  let ah = 0

  const resize = () => {
    w = window.innerWidth
    h = window.innerHeight
    aw = Math.max(320, Math.floor(w * 0.5))
    ah = Math.max(240, Math.floor(h * 0.5))
    aCanvas.width = aw
    aCanvas.height = ah

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    sCanvas.width = Math.floor(w * dpr)
    sCanvas.height = Math.floor(h * dpr)
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  const flakeCount = w < 640 ? 32 : 64
  const flakes: SnowFlake[] = Array.from({ length: flakeCount }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.0 + Math.random() * 2.4,
    vx: (Math.random() - 0.4) * 0.25,
    vy: 0.35 + Math.random() * 0.65,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: 0.25 + Math.random() * 0.45,
    alpha: 0.35 + Math.random() * 0.55,
  }))

  const drawCurtain = (c: CurtainSpec, t: number) => {
    const px = mouseX * c.depth
    const py = mouseY * (c.depth * 0.45)
    const steps = 44
    const pts: Array<{ x: number; y: number }> = []

    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const x = u * aw
      const wave =
        Math.sin(u * Math.PI * c.freq1 + t * c.speed) * 0.55 +
        Math.sin(u * Math.PI * c.freq2 - t * c.speed * 1.35) * 0.3 +
        Math.cos(u * Math.PI * (c.freq1 + 1.4) + t * 0.22) * 0.15
      const y = (c.baseY + wave * c.amp) * ah + py
      pts.push({ x: x + px * (u - 0.5) * 0.35, y })
    }

    const curtainH = c.height * ah
    aCtx.beginPath()
    aCtx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1]
      const curr = pts[i]
      const mx = (prev.x + curr.x) * 0.5
      const my = (prev.y + curr.y) * 0.5
      aCtx.quadraticCurveTo(prev.x, prev.y, mx, my)
    }
    const last = pts[pts.length - 1]
    aCtx.lineTo(last.x, last.y)

    for (let i = pts.length - 1; i >= 0; i--) {
      const u = i / steps
      const lift = curtainH * (0.78 + 0.22 * Math.sin(u * Math.PI * 2.3 + t * 0.4))
      aCtx.lineTo(pts[i].x, pts[i].y - lift)
    }
    aCtx.closePath()

    const minY = Math.min(...pts.map((p) => p.y))
    const maxY = Math.max(...pts.map((p) => p.y))
    const grad = aCtx.createLinearGradient(0, maxY, 0, minY - curtainH)
    grad.addColorStop(0, c.cBottom)
    grad.addColorStop(0.38, c.cMid)
    grad.addColorStop(1, c.cTop)

    aCtx.fillStyle = grad
    aCtx.fill()

    aCtx.beginPath()
    aCtx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i++) {
      aCtx.lineTo(pts[i].x, pts[i].y)
    }
    aCtx.strokeStyle = c.cBottom
    aCtx.lineWidth = 2.4
    aCtx.stroke()
  }

  let lastFrame = 0
  const start = performance.now()

  const tick = (now: number) => {
    rafId = requestAnimationFrame(tick)
    if (document.visibilityState === 'hidden') return
    if (now - lastFrame < 28) return
    lastFrame = now

    const t = (now - start) * 0.001
    mouseX += (targetMouseX - mouseX) * 0.05
    mouseY += (targetMouseY - mouseY) * 0.05
    parallaxX.value = -mouseX * 12
    parallaxY.value = -mouseY * 8

    aCtx.clearRect(0, 0, aw, ah)
    aCtx.globalCompositeOperation = isDark.value ? 'screen' : 'source-over'
    const list = isDark.value ? DARK_CURTAINS : LIGHT_CURTAINS
    for (const c of list) {
      drawCurtain(c, t)
    }
    aCtx.globalCompositeOperation = 'source-over'

    // Gentle drifting winter snow
    sCtx.clearRect(0, 0, w, h)
    for (const f of flakes) {
      f.y += f.vy
      f.x += f.vx + Math.sin(t * 1.1 + f.swayPhase) * f.swayAmp
      if (f.y > h + 8) {
        f.y = -8
        f.x = Math.random() * w
      }
      if (f.x < -8) f.x = w + 8
      if (f.x > w + 8) f.x = -8

      sCtx.beginPath()
      sCtx.arc(f.x + mouseX * 8, f.y + mouseY * 5, f.r, 0, Math.PI * 2)
      sCtx.fillStyle = isDark.value ? '#f0fdfa' : '#ffffff'
      sCtx.globalAlpha = isDark.value ? f.alpha * 0.72 : f.alpha * 0.85
      sCtx.fill()
    }
    sCtx.globalAlpha = 1
  }

  rafId = requestAnimationFrame(tick)

  cleanupFn = () => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointerMove)
  }
})

onBeforeUnmount(() => {
  if (cleanupFn) {
    cleanupFn()
    cleanupFn = null
  }
})
</script>

<template>
  <div class="aurora-ambient" aria-hidden="true">
    <div class="aurora-scenery-layer" :style="sceneryStyle" />
    <div class="aurora-scenery-veil" />
    <canvas ref="auroraCanvasRef" class="aurora-curtain-canvas" />
    <canvas ref="snowCanvasRef" class="aurora-snow-canvas" />
  </div>
</template>

<style scoped>
.aurora-ambient {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.aurora-scenery-layer {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: right bottom;
  background-repeat: no-repeat;
  opacity: 0.24;
  filter: saturate(0.95) brightness(1.16);
  transition: opacity 0.4s ease;
  will-change: transform;
}

.dark .aurora-scenery-layer {
  opacity: 0.46;
  filter: saturate(1.05) brightness(0.92);
}

.aurora-scenery-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(246, 252, 251, 0.72) 0%,
    rgba(246, 252, 251, 0.48) 52%,
    rgba(246, 252, 251, 0.22) 100%
  );
}

.dark .aurora-scenery-veil {
  background: linear-gradient(
    180deg,
    rgba(12, 26, 34, 0.65) 0%,
    rgba(12, 26, 34, 0.42) 55%,
    rgba(12, 26, 34, 0.18) 100%
  );
}

.aurora-curtain-canvas {
  position: absolute;
  inset: -4%;
  width: 108%;
  height: 108%;
  filter: blur(20px) saturate(1.15);
  display: block;
}

.aurora-snow-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
