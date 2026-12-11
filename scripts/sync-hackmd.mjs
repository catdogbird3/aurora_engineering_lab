import crypto from 'node:crypto'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const TOKEN = process.env.HACKMD_API_TOKEN
if (!TOKEN) {
  console.log('HACKMD_API_TOKEN not set; skipping HackMD sync.')
  process.exit(0)
}

const ROOT = path.resolve(import.meta.dirname, '..')
const MAP_PATH = path.join(ROOT, 'docs/.vitepress/hackmd-map.json')
const SITE_BASE = 'https://catdogbird3.github.io/aurora_engineering_lab'
const MAX_HACKMD_BYTES = 85_000

const mapData = fs.existsSync(MAP_PATH)
  ? JSON.parse(fs.readFileSync(MAP_PATH, 'utf-8'))
  : { files: {} }
if (!mapData.files) mapData.files = {}

const FAILOVER_MERMAID = [
  '```mermaid',
  'flowchart TD',
  '    A["1. 使用者輸入：提問 / 網址 / 圖片"] -->|"5ms"| B["2. 前端知識召回：rag.data.ts Top-5"]',
  '    B -->|"HTTPS"| C["3. Cloudflare Worker 安全轉發：CORS + Secrets"]',
  '    C --> D["第一順位：Groq LPU（約 0.6s，支援 VLM 與 Compound）"]',
  '    D -->|"429 限流 / 503 忙碌"| E["第二順位：Cerebras（每日 100 萬免費 Tokens）"]',
  '    E -->|"失敗降級"| F["第三順位：Workers AI（10K Neurons）/ Gemini"]',
  '    F -->|"離線兜底"| G["純本地檢索卡片 / 本機 Ollama（0 上限）"]',
  '```',
].join('\n')

function extractTitle(raw, relPath) {
  const fm = raw.match(/^---\r?\n[\s\S]*?\btitle:\s*["']?(.+?)["']?\r?\n[\s\S]*?---/)
  if (fm) return fm[1].trim()
  const h1 = raw.match(/^#\s+(.+)$/m)
  if (h1) return h1[1].trim()
  return path.basename(relPath, '.md')
}

function toLiveUrl(relPath) {
  let clean = relPath.replace(/^docs\//, '').replace(/\.md$/, '')
  if (clean === 'index') return `${SITE_BASE}/`
  if (clean.endsWith('/index')) clean = clean.slice(0, -'index'.length)
  return `${SITE_BASE}/${clean}`
}

function toHackmdMarkdown(raw, relPath) {
  const liveUrl = toLiveUrl(relPath)
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<ArchitectureDiagram\s+kind=["']free-rag-failover["']\s*\/>/g, FAILOVER_MERMAID)
    .replace(
      /<(ArchitectureDiagram|InteractiveChecklist|PromptCard|TestDemoCompare|PortfolioShowcase|DigestCalendar|HomeInteractiveShowcase)[\s\S]*?\/>/g,
      `> 💡 此區塊包含互動元件，完整互動圖表與檢視請見線上版：[Aurora Engineering Lab](${liveUrl})`
    )
    .replace(/<ArticleCountBadge[^>]*\/>/g, '')
    .replace(
      /::: details ([^\n]+)\n([\s\S]*?)\n:::/g,
      (_, summary, body) => `> **${summary}**\n\n${body}`
    )
}

function fitForHackmdLimit(content, liveUrl) {
  if (Buffer.byteLength(content, 'utf8') <= MAX_HACKMD_BYTES) {
    return content
  }

  const notice =
    `\n\n---\n\n> 📚 **篇幅精簡提示**：本文累計內容超過 HackMD 單頁容量上限（100 KB），此公開筆記僅自動同步最新章節；完整歷史歸檔與互動檢視請見線上版：[Aurora Engineering Lab](${liveUrl})\n`
  const budget = MAX_HACKMD_BYTES - Buffer.byteLength(notice, 'utf8')

  const sections = content.split(/\n(?=## )/)
  if (sections.length > 1) {
    let kept = sections[0]
    for (let i = 1; i < sections.length; i++) {
      const candidate = `${kept}\n${sections[i]}`
      if (Buffer.byteLength(candidate, 'utf8') > budget) {
        if (i === 1) {
          // Even intro + first section exceeds budget; truncate cleanly below
          kept = candidate
        }
        break
      }
      kept = candidate
    }
    if (Buffer.byteLength(kept, 'utf8') <= budget) {
      return `${kept.trimEnd()}${notice}`
    }
    content = kept
  }

  const lines = content.split('\n')
  const out = []
  let bytes = 0
  for (const line of lines) {
    const lineBytes = Buffer.byteLength(line + '\n', 'utf8')
    if (bytes + lineBytes > budget) break
    out.push(line)
    bytes += lineBytes
  }
  return `${out.join('\n').trimEnd()}${notice}`
}

function getChangedDocFiles() {
  try {
    const out = execSync('git diff --name-only --diff-filter=AM HEAD~1 HEAD -- "docs/**/*.md"', {
      cwd: ROOT,
      encoding: 'utf-8',
    })
    const files = out
      .split(/\r?\n/)
      .map((s) => s.trim().replace(/\\/g, '/'))
      .filter((s) => s.endsWith('.md') && !s.startsWith('docs/.vitepress/'))

    // When the sync script itself changes, retry pending oversized digest pages
    const scriptChanged = execSync('git diff --name-only HEAD~1 HEAD -- "scripts/sync-hackmd.mjs"', {
      cwd: ROOT,
      encoding: 'utf-8',
    }).trim()
    if (scriptChanged) {
      for (const digest of ['docs/platform/ai-daily.md', 'docs/platform/edge-ai-weekly.md']) {
        if (!files.includes(digest)) files.push(digest)
      }
    }
    return files
  } catch {
    return []
  }
}

const changedFiles = getChangedDocFiles()
console.log(`Changed docs/*.md files detected: ${changedFiles.length}`)

let mapUpdated = false
for (const relPath of changedFiles) {
  const abs = path.join(ROOT, relPath)
  if (!fs.existsSync(abs)) continue

  const raw = fs.readFileSync(abs, 'utf-8')
  const hash = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16)
  const existing = mapData.files[relPath] || {}

  if (existing.hash === hash && existing.noteId) {
    console.log(`Unchanged hash for ${relPath}; skip.`)
    continue
  }

  let noteId = existing.noteId
  if (!noteId) {
    const originMatch = raw.match(/原文 ID：`([A-Za-z0-9_-]+)`/)
    if (originMatch) noteId = originMatch[1]
  }

  const title = extractTitle(raw, relPath)
  const rawConverted = toHackmdMarkdown(raw, relPath)
  const content = fitForHackmdLimit(rawConverted, toLiveUrl(relPath))
  if (content !== rawConverted) {
    console.log(
      `Trimmed ${relPath} for HackMD limit: ${Buffer.byteLength(rawConverted, 'utf8')} -> ${Buffer.byteLength(content, 'utf8')} bytes`
    )
  }

  // Safety: ONLY update or create notes mapped to docs/ in this repo.
  // Never delete any HackMD note and never touch unmapped private notes.
  if (noteId) {
    const resp = await fetch(`https://api.hackmd.io/v1/notes/${noteId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        readPermission: 'guest',
        writePermission: 'owner',
      }),
    })
    if (!resp.ok) {
      throw new Error(`PATCH ${noteId} (${relPath}) failed: ${resp.status} ${await resp.text()}`)
    }
    console.log(`Updated HackMD public note ${noteId} <- ${relPath}`)
  } else {
    const resp = await fetch('https://api.hackmd.io/v1/notes', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        content,
        readPermission: 'guest',
        writePermission: 'owner',
      }),
    })
    if (!resp.ok) {
      throw new Error(`POST (${relPath}) failed: ${resp.status} ${await resp.text()}`)
    }
    const created = await resp.json()
    noteId = created.id
    console.log(`Created HackMD public note ${noteId} <- ${relPath}`)
  }

  mapData.files[relPath] = { noteId, hash }
  mapUpdated = true
  await new Promise((r) => setTimeout(r, 350))
}

if (mapUpdated) {
  fs.writeFileSync(MAP_PATH, JSON.stringify(mapData, null, 2) + '\n', 'utf-8')
  console.log('Updated docs/.vitepress/hackmd-map.json')
}
