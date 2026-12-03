import fs from 'node:fs'
import path from 'node:path'

export interface DomainCounts {
  courses: number
  firmwareNotes: number
  bleAndAnt: number
  mcuAndC: number
  edgeAi: number
  aiStarterPack: number
  audioSeld: number
  devTools: number
  algorithms: number
  handGestureGame: number
  a3cHighway: number
  totalNotes: number
  totalAll: number
}

function countMd(absDir: string, includeIndex = false): number {
  if (!fs.existsSync(absDir)) return 0
  let total = 0
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(absDir, entry.name)
    if (entry.isDirectory()) {
      total += countMd(full, includeIndex)
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      if (includeIndex || entry.name !== 'index.md') {
        total += 1
      }
    }
  }
  return total
}

function resolveDocsRoot(): string {
  const fromMeta = path.resolve(import.meta.dirname, '..', '..')
  if (fs.existsSync(path.join(fromMeta, 'platform'))) {
    return fromMeta
  }
  const fromCwd = path.resolve(process.cwd(), 'docs')
  if (fs.existsSync(path.join(fromCwd, 'platform'))) {
    return fromCwd
  }
  return fromMeta
}

function computeCounts(): DomainCounts {
  const docsRoot = resolveDocsRoot()
  const courses = countMd(path.join(docsRoot, 'courses/firmware-ai-workflow'), true)
  const firmwareNotes = countMd(path.join(docsRoot, 'platform/firmware-notes'), false)
  const bleAndAnt = countMd(path.join(docsRoot, 'platform/firmware-notes/05-ble-and-ant'), false)
  const mcuAndC = Math.max(0, firmwareNotes - bleAndAnt)
  const edgeAi = countMd(path.join(docsRoot, 'platform/edge-ai'), false)
  const aiStarterPack = countMd(path.join(docsRoot, 'platform/edge-ai/01-ai-starter-pack'), false)
  const audioSeld = countMd(path.join(docsRoot, 'platform/edge-ai/02-audio-seld'), false)
  const devTools = countMd(path.join(docsRoot, 'platform/dev-tools'), false)
  const algorithms = countMd(path.join(docsRoot, 'platform/algorithms'), false)
  const handGestureGame = countMd(path.join(docsRoot, 'platform/projects/hand-gesture-game'), true)
  const a3cHighway = countMd(path.join(docsRoot, 'platform/projects/a3c-highway-rl'), true)
  const totalNotes = firmwareNotes + edgeAi + devTools + algorithms
  const totalAll = totalNotes + courses + handGestureGame + a3cHighway

  return {
    courses,
    firmwareNotes,
    bleAndAnt,
    mcuAndC,
    edgeAi,
    aiStarterPack,
    audioSeld,
    devTools,
    algorithms,
    handGestureGame,
    a3cHighway,
    totalNotes,
    totalAll,
  }
}

declare const data: DomainCounts
export { data }

export default {
  watch: ['../../**/*.md'],
  load(): DomainCounts {
    return computeCounts()
  },
}
