<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'

const { isDark } = useData()
const auroraCanvasRef = ref<HTMLCanvasElement | null>(null)
const dustCanvasRef = ref<HTMLCanvasElement | null>(null)

let rafId = 0
let targetMouseX = 0
let targetMouseY = 0
let mouseX = 0
let mouseY = 0
let cleanupFn: (() => void) | null = null

interface DustMote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  phase: number
  color: string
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
    cBottom: 'rgba(94, 234, 212, 0.42)',
    cMid: 'rgba(20, 184, 166, 0.22)',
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
    cBottom: 'rgba(56, 189, 248, 0.36)',
    cMid: 'rgba(52, 211, 153, 0.18)',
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
    cBottom: 'rgba(167, 243, 208, 0.34)',
    cMid: 'rgba(45, 212, 191, 0.16)',
    cTop: 'rgba(167, 243, 208, 0)',
    depth: 12,
  },
  {
    baseY: 0.42,
    amp: 0.055,
    freq1: 1.5,
    freq2: 3.1,
    speed: 0.22,
    height: 0.3,
    cBottom: 'rgba(125, 211, 252, 0.26)',
    cMid: 'rgba(20, 184, 166, 0.12)',
    cTop: 'rgba(125, 211, 252, 0)',
    depth: 34,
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
    cBottom: 'rgba(20, 184, 166, 0.24)',
    cMid: 'rgba(56, 189, 248, 0.14)',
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
    cBottom: 'rgba(56, 189, 248, 0.22)',
    cMid: 'rgba(52, 211, 153, 0.12)',
    cTop: 'rgba(52, 211, 153, 0)',
    depth: 24,
  },
  {
    baseY: 0.16,
    amp: 0.055,
    freq1: 2.7,
    freq2: 4.9,
    speed: 0.4,
    height: 0.28,
    cBottom: 'rgba(52, 211, 153, 0.2)',
    cMid: 'rgba(94, 234, 212, 0.11)',
    cTop: 'rgba(94, 234, 212, 0)',
    depth: 10,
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
  const dCanvas = dustCanvasRef.value
  if (!aCanvas || !dCanvas) return
  const aCtx = aCanvas.getContext('2d')
  const dCtx = dCanvas.getContext('2d')
  if (!aCtx || !dCtx) return

  let w = 0
  let h = 0
  let aw = 0
  let ah = 0

  const resize = () => {
    w = window.innerWidth
    h = window.innerHeight
    // Render aurora at 50% scale + CSS blur for silky, zero-banding organic glow at high FPS
    aw = Math.max(320, Math.floor(w * 0.5))
    ah = Math.max(240, Math.floor(h * 0.5))
    aCanvas.width = aw
    aCanvas.height = ah

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    dCanvas.width = Math.floor(w * dpr)
    dCanvas.height = Math.floor(h * dpr)
    dCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  const moteColors = ['#5eead4', '#7dd3fc', '#6ee7b7', '#ffffff']
  const motes: DustMote[] = Array.from({ length: w < 640 ? 22 : 42 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.9 + Math.random() * 1.8,
    vx: (Math.random() - 0.5) * 0.16,
    vy: -0.08 - Math.random() * 0.22,
    phase: Math.random() * Math.PI * 2,
    color: moteColors[Math.floor(Math.random() * moteColors.length)],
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

    // Upper feather fade edge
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

    // Crisp luminous bottom edge streak along the curtain fold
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
    if (now - lastFrame < 28) return // ~35fps smooth cap for cool & quiet CPU
    lastFrame = now

    const t = (now - start) * 0.001
    mouseX += (targetMouseX - mouseX) * 0.05
    mouseY += (targetMouseY - mouseY) * 0.05

    aCtx.clearRect(0, 0, aw, ah)
    aCtx.globalCompositeOperation = isDark.value ? 'screen' : 'source-over'
    const list = isDark.value ? DARK_CURTAINS : LIGHT_CURTAINS
    for (const c of list) {
      drawCurtain(c, t)
    }
    aCtx.globalCompositeOperation = 'source-over'

    // Subtle floating stardust motes
    dCtx.clearRect(0, 0, w, h)
    for (const m of motes) {
      m.x += m.vx
      m.y += m.vy
      if (m.y < -10) {
        m.y = h + 10
        m.x = Math.random() * w
      }
      if (m.x < -10) m.x = w + 10
      if (m.x > w + 10) m.x = -10

      const alpha = (isDark.value ? 0.55 : 0.45) * (0.4 + 0.6 * Math.sin(t * 1.8 + m.phase))
      dCtx.beginPath()
      dCtx.arc(m.x + mouseX * 10, m.y + mouseY * 6, m.r, 0, Math.PI * 2)
      dCtx.fillStyle = m.color
      dCtx.globalAlpha = Math.max(0.08, alpha)
      dCtx.fill()
    }
    dCtx.globalAlpha = 1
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
    <canvas ref="auroraCanvasRef" class="aurora-curtain-canvas" />
    <canvas ref="dustCanvasRef" class="aurora-dust-canvas" />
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

.aurora-curtain-canvas {
  position: absolute;
  inset: -4%;
  width: 108%;
  height: 108%;
  filter: blur(20px) saturate(1.15);
  display: block;
}

.aurora-dust-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
