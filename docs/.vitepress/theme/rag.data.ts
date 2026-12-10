import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

export interface RagChunk {
  id: string
  domain: string
  tone: 'mint' | 'sky' | 'amber' | 'violet' | 'rose'
  title: string
  section: string
  url: string
  snippet: string
}

export interface LatestArticle {
  title: string
  date: string
  url: string
  domain: string
  tone: RagChunk['tone']
}

export interface RagDataPayload {
  chunks: RagChunk[]
  latestArticle: LatestArticle | null
}

function resolveDocsRoot(): string {
  const fromMeta = path.resolve(import.meta.dirname, '..', '..')
  if (fs.existsSync(path.join(fromMeta, 'platform'))) return fromMeta
  const fromCwd = path.resolve(process.cwd(), 'docs')
  if (fs.existsSync(path.join(fromCwd, 'platform'))) return fromCwd
  return fromMeta
}

function classifyDomain(relPosix: string): { domain: string; tone: RagChunk['tone'] } {
  if (relPosix.startsWith('courses/') || relPosix.startsWith('platform/projects/') || relPosix.startsWith('platform/edge-ai/01-ai-starter-pack/')) {
    return { domain: 'AI 實戰講義', tone: 'rose' }
  }
  if (relPosix.startsWith('platform/firmware-notes/')) return { domain: '韌體與 BLE', tone: 'mint' }
  if (relPosix.startsWith('platform/edge-ai/')) return { domain: 'Edge AI / SELD', tone: 'sky' }
  if (relPosix.startsWith('platform/dev-tools/')) return { domain: '開發與自動化', tone: 'amber' }
  if (relPosix.startsWith('platform/algorithms/')) return { domain: '演算法練功坊', tone: 'violet' }
  if (relPosix === 'platform/ai-daily.md') return { domain: 'AI 技術日報', tone: 'sky' }
  if (relPosix === 'platform/edge-ai-weekly.md') return { domain: 'Edge AI 週報', tone: 'mint' }
  if (relPosix === 'platform/portfolio.md') return { domain: '個人作品集', tone: 'amber' }
  return { domain: '平台總覽', tone: 'mint' }
}

function stripMarkdownNoise(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' [程式碼實作] ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`|_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function toUrl(relPosix: string): string {
  if (relPosix === 'index.md') return '/'
  if (relPosix.endsWith('/index.md')) return '/' + relPosix.slice(0, -'index.md'.length)
  return '/' + relPosix.replace(/\.md$/, '')
}

function slugifyHeading(h: string): string {
  const custom = h.match(/\{#([^}]+)\}\s*$/)
  if (custom) return custom[1].trim()
  return h
    .replace(/\{#[^}]+\}\s*$/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s]+/g, '-')
    .replace(/[^\p{L}\p{N}\-_]/gu, '')
}

function walkMd(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full, out)
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

function collectGitDates(docsRoot: string): Map<string, { ts: number; date: string }> {
  const map = new Map<string, { ts: number; date: string }>()
  try {
    const repoRoot = path.resolve(docsRoot, '..')
    const raw = execSync(
      'git -c core.quotepath=false log -n 300 --date=format:%Y-%m-%d --name-only --format="__COMMIT__:%ct|%ad" -- docs/',
      { cwd: repoRoot, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
    let curTs = 0
    let curDate = ''
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      if (trimmed.startsWith('__COMMIT__:')) {
        const parts = trimmed.slice('__COMMIT__:'.length).split('|')
        curTs = Number(parts[0]) || 0
        curDate = parts[1] || ''
        continue
      }
      if (!trimmed.endsWith('.md') || !curDate) continue
      const relPosix = trimmed.replace(/^docs\//, '')
      if (!map.has(relPosix)) {
        map.set(relPosix, { ts: curTs, date: curDate })
      }
    }
  } catch {
    // Fallback to filesystem mtime if git is unavailable
  }
  return map
}

function isArticlePage(relPosix: string): boolean {
  if (relPosix === 'index.md' || relPosix.endsWith('/index.md')) return false
  if (relPosix === 'platform/donate.md' || relPosix === 'platform/portfolio.md') return false
  return true
}

function formatDateYmd(ms: number): string {
  const d = new Date(ms)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function buildRagData(): RagDataPayload {
  const docsRoot = resolveDocsRoot()
  const files = walkMd(docsRoot)
  const gitDates = collectGitDates(docsRoot)
  const chunks: RagChunk[] = []
  let latestArticle: LatestArticle | null = null
  let latestTs = -1
  let seq = 0

  for (const absFile of files) {
    const relPosix = path.relative(docsRoot, absFile).replace(/\\/g, '/')
    if (relPosix === 'index.md') continue

    const raw = fs.readFileSync(absFile, 'utf-8')
    const fmTitle = raw.match(/^---\r?\n[\s\S]*?\btitle:\s*["']?(.+?)["']?\r?\n[\s\S]*?---/)
    const h1Match = raw.match(/^#\s+(.+)$/m)
    const pageTitle = (fmTitle?.[1] || h1Match?.[1] || path.basename(relPosix, '.md'))
      .replace(/\{#[^}]+\}/g, '')
      .trim()

    const { domain, tone } = classifyDomain(relPosix)
    const baseUrl = toUrl(relPosix)

    if (isArticlePage(relPosix)) {
      const gitMeta = gitDates.get(relPosix)
      let ts = gitMeta ? gitMeta.ts : 0
      let date = gitMeta ? gitMeta.date : ''
      if (!gitMeta) {
        const stat = fs.statSync(absFile)
        ts = Math.floor(stat.mtimeMs / 1000)
        date = formatDateYmd(stat.mtimeMs)
      }
      if (ts > latestTs) {
        latestTs = ts
        latestArticle = {
          title: pageTitle,
          date,
          url: baseUrl,
          domain,
          tone,
        }
      }
    }

    // Split by ## headings so every chunk points cleanly to its section
    const sections = raw.split(/\r?\n(?=##\s+)/)
    let addedForFile = 0

    for (const sec of sections) {
      const headingMatch = sec.match(/^##\s+(.+)$/m)
      const secHeading = headingMatch
        ? headingMatch[1].replace(/\{#[^}]+\}/g, '').trim()
        : '導覽與核心摘要'
      const bodyClean = stripMarkdownNoise(headingMatch ? sec.slice(headingMatch[0].length) : sec)
      if (bodyClean.length < 36) continue

      const snippet = bodyClean.slice(0, 320)
      const anchor = headingMatch ? slugifyHeading(headingMatch[1]) : ''
      const url = anchor ? `${baseUrl}#${anchor}` : baseUrl

      seq += 1
      addedForFile += 1
      chunks.push({
        id: `c${seq}`,
        domain,
        tone,
        title: pageTitle,
        section: secHeading,
        url,
        snippet,
      })

      // Cap giant daily/weekly digest files to keep client payload fast
      if (addedForFile >= 24) break
    }
  }

  return { chunks, latestArticle }
}

declare const data: RagDataPayload
export { data }

export default {
  watch: ['../../**/*.md'],
  load(): RagDataPayload {
    return buildRagData()
  },
}

