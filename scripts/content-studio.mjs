import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'

const ROOT_DIR = path.resolve(import.meta.dirname, '..')
const DOCS_DIR = path.join(ROOT_DIR, 'docs')
const ALLOWED_ROOTS = ['platform', 'courses']
const PORT = Number(process.env.STUDIO_PORT || 5174)

function resolveSafeDocsPath(relPath) {
  const cleaned = String(relPath || '').replace(/^\/+|\/+$/g, '').replace(/\\/g, '/')
  const parts = cleaned.split('/').filter(Boolean)
  if (parts.length === 0 || !ALLOWED_ROOTS.includes(parts[0])) {
    throw new Error('路徑必須位於 platform/ 或 courses/ 底下')
  }
  if (parts.some((p) => p === '..' || p === '.' || p.startsWith('.'))) {
    throw new Error('無效的路徑名稱')
  }
  const resolved = path.resolve(DOCS_DIR, ...parts)
  if (!resolved.startsWith(DOCS_DIR + path.sep)) {
    throw new Error('路徑超出允許範圍')
  }
  return { abs: resolved, rel: parts.join('/') }
}

function extractTitle(filePath, fallback) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const fm = content.match(/^---\r?\n[\s\S]*?\btitle:\s*["']?(.+?)["']?\r?\n[\s\S]*?---/)
    if (fm) return fm[1].trim()
    const h1 = content.match(/^#\s+(.+)$/m)
    if (h1) return h1[1].trim()
  } catch {
    // ignore
  }
  return fallback
}

function scanTree() {
  const folders = []
  const articles = []

  function walk(absDir, relDir, depth) {
    const entries = fs.readdirSync(absDir, { withFileTypes: true })
    const dirs = entries
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))
    const files = entries
      .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md')
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

    const indexPath = path.join(absDir, 'index.md')
    const folderTitle = fs.existsSync(indexPath)
      ? extractTitle(indexPath, path.basename(absDir))
      : path.basename(absDir)

    folders.push({
      rel: relDir,
      title: folderTitle,
      depth,
      articleCount: files.length,
      subDirCount: dirs.length,
    })

    for (const f of files) {
      const fileRel = `${relDir}/${f.name}`
      articles.push({
        rel: fileRel,
        folderRel: relDir,
        name: f.name,
        title: extractTitle(path.join(absDir, f.name), f.name.replace(/\.md$/, '')),
      })
    }

    for (const d of dirs) {
      walk(path.join(absDir, d.name), `${relDir}/${d.name}`, depth + 1)
    }
  }

  for (const root of ALLOWED_ROOTS) {
    const abs = path.join(DOCS_DIR, root)
    if (fs.existsSync(abs)) {
      walk(abs, root, 0)
    }
  }

  return { folders, articles }
}

function syncFolderIndex(relDir) {
  const { abs } = resolveSafeDocsPath(relDir)
  const indexPath = path.join(abs, 'index.md')
  if (!fs.existsSync(indexPath)) return
  // Do not overwrite customized landing pages like platform/index.md or courses/*/index.md
  if (relDir === 'platform' || relDir.startsWith('courses/')) return

  const raw = fs.readFileSync(indexPath, 'utf-8')
  const h1Match = raw.match(/^#\s+(.+)$/m)
  const title = h1Match ? h1Match[1].trim() : path.basename(abs)

  // Preserve intro text before first "## " section
  const introBlock = raw.split(/\r?\n##\s+/)[0].trim()
  const lines = [introBlock, '']

  const entries = fs.readdirSync(abs, { withFileTypes: true })
  const dirs = entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))
  const files = entries
    .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md')
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

  if (dirs.length > 0) {
    lines.push('## 📁 子分類目錄', '')
    for (const d of dirs) {
      const subIdx = path.join(abs, d.name, 'index.md')
      const subTitle = fs.existsSync(subIdx) ? extractTitle(subIdx, d.name) : d.name
      lines.push(`- [${subTitle}](/${relDir}/${d.name}/)`)
    }
    lines.push('')
  }

  if (files.length > 0) {
    lines.push('## 📄 收錄文章', '')
    for (const f of files) {
      const slug = f.name.replace(/\.md$/, '')
      const fTitle = extractTitle(path.join(abs, f.name), slug)
      lines.push(`- [${fTitle}](/${relDir}/${slug})`)
    }
    lines.push('')
  }

  fs.writeFileSync(indexPath, lines.join('\n'), 'utf-8')
  void title
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 1024 * 1024) {
        reject(new Error('Request too large'))
      }
    })
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

function runCmd(cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd: ROOT_DIR, shell: process.platform === 'win32' }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        code: err ? err.code || 1 : 0,
        output: [stdout, stderr].filter(Boolean).join('\n'),
      })
    })
  })
}

const HTML_UI = `<!doctype html>
<html lang="zh-TW">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Aurora Content Studio｜資料夾與文章管理台</title>
  <style>
    :root { --bg:#0b1120; --card:#111827; --border:#1f2937; --text:#e2e8f0; --muted:#94a3b8; --accent:#38bdf8; --ok:#34d399; --err:#fb7185; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background:var(--bg); color:var(--text); }
    header { padding:18px 24px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    h1 { margin:0; font-size:1.2rem; color:var(--accent); }
    main { max-width:1200px; margin:20px auto; padding:0 20px; display:grid; grid-template-columns:1.1fr 1fr; gap:20px; }
    @media (max-width: 900px) { main { grid-template-columns:1fr; } }
    .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:18px; margin-bottom:16px; }
    .card h2 { margin:0 0 12px; font-size:1rem; }
    label { display:block; font-size:0.84rem; color:var(--muted); margin:10px 0 4px; }
    input, select { width:100%; padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:#0f172a; color:var(--text); font-size:0.9rem; }
    button { margin-top:12px; padding:8px 14px; border-radius:8px; border:none; background:var(--accent); color:#0b1120; font-weight:700; cursor:pointer; }
    button.secondary { background:#1e293b; color:var(--text); border:1px solid #334155; }
    button.danger { background:rgba(251,113,133,0.18); color:var(--err); border:1px solid var(--err); }
    .tree { max-height:640px; overflow-y:auto; font-size:0.88rem; }
    .folder-row { display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-radius:6px; background:#0f172a; margin-top:6px; }
    .article-row { padding:4px 8px; color:var(--muted); display:flex; justify-content:space-between; gap:8px; border-left:2px solid #1e293b; margin-top:3px; }
    .badge { font-size:0.75rem; padding:1px 7px; border-radius:999px; background:rgba(56,189,248,0.15); color:var(--accent); }
    pre { background:#020617; padding:12px; border-radius:8px; overflow-x:auto; font-size:0.82rem; max-height:220px; }
    .status { font-size:0.86rem; margin-top:8px; min-height:20px; }
    .ok { color:var(--ok); }
    .err { color:var(--err); }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Aurora Content Studio｜資料夾與文章管理台</h1>
      <div style="font-size:0.82rem;color:var(--muted)">變更會直接寫入 docs/，VitePress 側邊欄自動依資料夾階層更新</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="secondary" onclick="runBuild()">測試建置 (docs:build)</button>
      <button onclick="gitPush()">一鍵 Commit & Push</button>
    </div>
  </header>

  <main>
    <div>
      <div class="card">
        <h2>📁 目前階層目錄樹</h2>
        <div id="tree" class="tree">載入中...</div>
      </div>
    </div>

    <div>
      <div class="card">
        <h2>➕ 新增資料夾（自動建立 index.md 與小箭頭）</h2>
        <label>父層資料夾</label>
        <select id="mkdir-parent"></select>
        <label>資料夾代號（英文小寫與連字號，例如 06-wifi-driver）</label>
        <input id="mkdir-slug" placeholder="例如：06-wifi-driver" />
        <label>顯示標題（中文名稱）</label>
        <input id="mkdir-title" placeholder="例如：Wi-Fi Driver 開發筆記" />
        <label>簡介說明</label>
        <input id="mkdir-desc" placeholder="例如：Wi-Fi 驅動狀態機與除錯整理。" />
        <button onclick="createFolder()">建立資料夾</button>
        <div id="mkdir-status" class="status"></div>
      </div>

      <div class="card">
        <h2>📦 移動文章到指定資料夾</h2>
        <label>選擇要移動的文章</label>
        <select id="move-article"></select>
        <label>目標資料夾</label>
        <select id="move-target"></select>
        <button onclick="moveArticle()">移動文章並更新目錄</button>
        <div id="move-status" class="status"></div>
      </div>

      <div class="card">
        <h2>📝 新增空白文章</h2>
        <label>目標資料夾</label>
        <select id="new-folder"></select>
        <label>檔案名稱（英文小寫，不含 .md）</label>
        <input id="new-slug" placeholder="例如：wifi-state-machine" />
        <label>文章標題</label>
        <input id="new-title" placeholder="例如：Wi-Fi 狀態機設計實戰" />
        <button onclick="createArticle()">建立文章</button>
        <div id="new-status" class="status"></div>
      </div>

      <div class="card">
        <h2>🖥️ 執行紀錄</h2>
        <pre id="console-log">就緒。</pre>
      </div>
    </div>
  </main>

  <script>
    let state = { folders: [], articles: [] };

    async function api(url, body) {
      const res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '操作失敗');
      return data;
    }

    function setLog(txt) {
      document.getElementById('console-log').textContent = txt;
    }

    async function refresh() {
      state = await api('/api/tree');
      const folderOpts = state.folders.map(f =>
        \`<option value="\${f.rel}">\${'　'.repeat(f.depth)}\${f.title} (\${f.rel})</option>\`
      ).join('');
      document.getElementById('mkdir-parent').innerHTML = folderOpts;
      document.getElementById('move-target').innerHTML = folderOpts;
      document.getElementById('new-folder').innerHTML = folderOpts;

      document.getElementById('move-article').innerHTML = state.articles.map(a =>
        \`<option value="\${a.rel}">[\${a.folderRel}] \${a.title}</option>\`
      ).join('');

      const byFolder = {};
      for (const a of state.articles) {
        (byFolder[a.folderRel] = byFolder[a.folderRel] || []).push(a);
      }

      document.getElementById('tree').innerHTML = state.folders.map(f => {
        const list = (byFolder[f.rel] || []).map(a =>
          \`<div class="article-row" style="margin-left:\${f.depth * 16 + 12}px"><span>📄 \${a.title}</span><span style="opacity:.6">\${a.name}</span></div>\`
        ).join('');
        const delBtn = (f.depth > 0 && f.articleCount === 0 && f.subDirCount === 0)
          ? \`<button class="danger" style="margin:0;padding:2px 8px;font-size:0.75rem" onclick="deleteFolder('\${f.rel}')">刪除空資料夾</button>\`
          : '';
        return \`
          <div class="folder-row" style="margin-left:\${f.depth * 16}px">
            <span>📁 <strong>\${f.title}</strong> <span class="badge">\${f.articleCount} 篇</span></span>
            <span>\${delBtn}</span>
          </div>
          \${list}
        \`;
      }).join('');
    }

    async function createFolder() {
      const st = document.getElementById('mkdir-status');
      try {
        const res = await api('/api/folder/create', {
          parentRel: document.getElementById('mkdir-parent').value,
          slug: document.getElementById('mkdir-slug').value,
          title: document.getElementById('mkdir-title').value,
          description: document.getElementById('mkdir-desc').value,
        });
        st.className = 'status ok';
        st.textContent = '已建立：' + res.rel;
        document.getElementById('mkdir-slug').value = '';
        document.getElementById('mkdir-title').value = '';
        document.getElementById('mkdir-desc').value = '';
        await refresh();
      } catch (e) {
        st.className = 'status err';
        st.textContent = e.message;
      }
    }

    async function moveArticle() {
      const st = document.getElementById('move-status');
      try {
        const res = await api('/api/article/move', {
          articleRel: document.getElementById('move-article').value,
          targetFolderRel: document.getElementById('move-target').value,
        });
        st.className = 'status ok';
        st.textContent = '已移動至：' + res.rel;
        await refresh();
      } catch (e) {
        st.className = 'status err';
        st.textContent = e.message;
      }
    }

    async function createArticle() {
      const st = document.getElementById('new-status');
      try {
        const res = await api('/api/article/create', {
          folderRel: document.getElementById('new-folder').value,
          slug: document.getElementById('new-slug').value,
          title: document.getElementById('new-title').value,
        });
        st.className = 'status ok';
        st.textContent = '已建立：' + res.rel;
        document.getElementById('new-slug').value = '';
        document.getElementById('new-title').value = '';
        await refresh();
      } catch (e) {
        st.className = 'status err';
        st.textContent = e.message;
      }
    }

    async function deleteFolder(rel) {
      if (!confirm('確定要刪除空資料夾 ' + rel + ' 嗎？')) return;
      await api('/api/folder/delete', { rel });
      await refresh();
    }

    async function runBuild() {
      setLog('正在執行 npm run docs:build...');
      const res = await api('/api/build', {});
      setLog((res.ok ? '[SUCCESS]\\n' : '[FAILED]\\n') + res.output);
    }

    async function gitPush() {
      const msg = prompt('輸入 Commit 訊息：', 'Organize folders and articles');
      if (!msg) return;
      setLog('正在執行 git add / commit / push...');
      const res = await api('/api/git-push', { message: msg });
      setLog((res.ok ? '[PUSHED]\\n' : '[ERROR]\\n') + res.output);
    }

    refresh();
  </script>
</body>
</html>`

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(HTML_UI)
      return
    }

    if (req.method === 'GET' && req.url === '/api/tree') {
      sendJson(res, 200, scanTree())
      return
    }

    if (req.method === 'POST' && req.url === '/api/folder/create') {
      const { parentRel, slug, title, description } = await readJsonBody(req)
      const cleanSlug = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-')
      if (!cleanSlug) throw new Error('請輸入有效的資料夾代號')
      const parent = resolveSafeDocsPath(parentRel)
      const targetRel = `${parent.rel}/${cleanSlug}`
      const target = resolveSafeDocsPath(targetRel)
      if (fs.existsSync(target.abs)) throw new Error('資料夾已存在')
      fs.mkdirSync(target.abs, { recursive: true })
      const h1 = String(title || cleanSlug).trim()
      const desc = String(description || `${h1} 技術筆記彙整。`).trim()
      fs.writeFileSync(path.join(target.abs, 'index.md'), `# ${h1}\n\n${desc}\n`, 'utf-8')
      syncFolderIndex(parent.rel)
      sendJson(res, 200, { rel: targetRel })
      return
    }

    if (req.method === 'POST' && req.url === '/api/folder/delete') {
      const { rel } = await readJsonBody(req)
      const target = resolveSafeDocsPath(rel)
      if (target.rel === 'platform' || target.rel.startsWith('courses/')) {
        throw new Error('不可刪除根目錄或課程目錄')
      }
      const entries = fs.readdirSync(target.abs)
      const nonIndex = entries.filter((e) => e !== 'index.md')
      if (nonIndex.length > 0) throw new Error('資料夾內仍有文章或子資料夾，請先移走')
      fs.rmSync(target.abs, { recursive: true, force: true })
      const parentRel = target.rel.split('/').slice(0, -1).join('/')
      syncFolderIndex(parentRel)
      sendJson(res, 200, { deleted: target.rel })
      return
    }

    if (req.method === 'POST' && req.url === '/api/article/move') {
      const { articleRel, targetFolderRel } = await readJsonBody(req)
      const src = resolveSafeDocsPath(articleRel)
      const dstDir = resolveSafeDocsPath(targetFolderRel)
      if (!fs.existsSync(src.abs) || !src.abs.endsWith('.md')) {
        throw new Error('找不到來源文章')
      }
      const fileName = path.basename(src.abs)
      if (fileName === 'index.md') throw new Error('不可移動 index.md')
      const dstFile = path.join(dstDir.abs, fileName)
      if (fs.existsSync(dstFile)) throw new Error('目標資料夾已存在同名檔案')
      fs.renameSync(src.abs, dstFile)
      const srcFolderRel = src.rel.split('/').slice(0, -1).join('/')
      syncFolderIndex(srcFolderRel)
      syncFolderIndex(dstDir.rel)
      sendJson(res, 200, { rel: `${dstDir.rel}/${fileName}` })
      return
    }

    if (req.method === 'POST' && req.url === '/api/article/create') {
      const { folderRel, slug, title } = await readJsonBody(req)
      const cleanSlug = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-')
      if (!cleanSlug) throw new Error('請輸入有效的文章檔名')
      const folder = resolveSafeDocsPath(folderRel)
      const targetFile = path.join(folder.abs, `${cleanSlug}.md`)
      if (fs.existsSync(targetFile)) throw new Error('文章已存在')
      const h1 = String(title || cleanSlug).trim()
      fs.writeFileSync(targetFile, `# ${h1}\n\n在此撰寫文章內容。\n`, 'utf-8')
      syncFolderIndex(folder.rel)
      sendJson(res, 200, { rel: `${folder.rel}/${cleanSlug}.md` })
      return
    }

    if (req.method === 'POST' && req.url === '/api/build') {
      const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'
      const result = await runCmd(npmBin, ['run', 'docs:build'])
      sendJson(res, 200, result)
      return
    }

    if (req.method === 'POST' && req.url === '/api/git-push') {
      const { message } = await readJsonBody(req)
      const msg = String(message || 'Update docs').trim()
      const addRes = await runCmd('git', ['add', 'docs/'])
      if (!addRes.ok) {
        sendJson(res, 200, addRes)
        return
      }
      const commitRes = await runCmd('git', ['commit', '-m', msg])
      const pushRes = await runCmd('git', ['push'])
      sendJson(res, 200, {
        ok: pushRes.ok,
        output: [addRes.output, commitRes.output, pushRes.output].filter(Boolean).join('\n'),
      })
      return
    }

    sendJson(res, 404, { error: 'Not found' })
  } catch (err) {
    sendJson(res, 400, { error: err instanceof Error ? err.message : String(err) })
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Aurora Content Studio running at http://127.0.0.1:${PORT}`)
})

