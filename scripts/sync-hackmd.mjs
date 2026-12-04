import fs from 'node:fs'
import path from 'node:path'

const TOKEN = process.env.HACKMD_API_TOKEN
if (!TOKEN) {
  console.log('HACKMD_API_TOKEN not set; skipping HackMD sync.')
  process.exit(0)
}

const ROOT = path.resolve(import.meta.dirname, '..')
const MAP_PATH = path.join(ROOT, 'docs/.vitepress/hackmd-map.json')
const config = JSON.parse(fs.readFileSync(MAP_PATH, 'utf-8'))

const FAILOVER_MERMAID = [
  '```mermaid',
  'flowchart TD',
  '    A[1. 使用者輸入：提問 / 網址 / 圖片] -->|5ms| B[2. 前端知識召回：rag.data.ts Top-5]',
  '    B -->|HTTPS| C[3. Cloudflare Worker 安全轉發：CORS + Secrets]',
  '    C --> D[第一順位：Groq LPU 約0.6s / 支援 VLM & Compound]',
  '    D -->|429 限流 / 503 忙碌| E[第二順位：Cerebras 每日 100 萬免費 Tokens]',
  '    E -->|失敗降級| F[第三順位：Workers AI 10K Neurons / Gemini]',
  '    F -->|離線兜底| G[純本地檢索卡片 / 本機 Ollama 0 上限]',
  '```',
].join('\n')

function toHackmdMarkdown(raw, title) {
  let out = raw
    .replace(/<ArchitectureDiagram\s+kind=["']free-rag-failover["']\s*\/>/g, FAILOVER_MERMAID)
    .replace(/^#\s+.+$/m, `# ${title}`)
  return out
}

for (const entry of config.notes || []) {
  if (!entry.noteId || !entry.file) continue
  const abs = path.join(ROOT, entry.file)
  if (!fs.existsSync(abs)) {
    console.warn(`Skip missing file: ${entry.file}`)
    continue
  }
  const raw = fs.readFileSync(abs, 'utf-8')
  const content = toHackmdMarkdown(raw, entry.title || path.basename(entry.file, '.md'))

  // Whitelist PATCH only: never delete notes and never alter readPermission/writePermission
  const resp = await fetch(`https://api.hackmd.io/v1/notes/${entry.noteId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  })

  if (!resp.ok) {
    const errText = await resp.text()
    throw new Error(`Failed updating HackMD note ${entry.noteId}: ${resp.status} ${errText}`)
  }
  console.log(`Synced ${entry.file} -> HackMD ${entry.noteId} (HTTP ${resp.status})`)
}
