import fs from 'node:fs'
import path from 'node:path'
import type { DefaultTheme } from 'vitepress'

const DOCS_ROOT = path.resolve(import.meta.dirname, '..')

export type BadgeTone = 'mint' | 'sky' | 'amber' | 'violet' | 'rose'

function countMarkdownRecursive(absDir: string, includeIndex = false): number {
  if (!fs.existsSync(absDir)) return 0
  let total = 0
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(absDir, entry.name)
    if (entry.isDirectory()) {
      total += countMarkdownRecursive(full, includeIndex)
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      if (includeIndex || entry.name !== 'index.md') {
        total += 1
      }
    }
  }
  return total
}

export function countDomainArticles(relDir: string, includeIndex = false): number {
  return countMarkdownRecursive(path.join(DOCS_ROOT, relDir), includeIndex)
}

export function domainLabelWithBadge(
  label: string,
  relDir: string,
  tone: BadgeTone = 'mint',
  unit = '篇',
  includeIndex = false
): string {
  const n = countDomainArticles(relDir, includeIndex)
  return `<span class="aurora-sb-row"><span class="aurora-sb-name">${label}</span><span class="aurora-sb-badge tone-${tone}">${n} ${unit}</span></span>`
}

function extractTitle(filePath: string, fallback: string): string {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const fmMatch = content.match(/^---\r?\n[\s\S]*?\btitle:\s*["']?(.+?)["']?\r?\n[\s\S]*?---/)
    if (fmMatch) return fmMatch[1].trim()
    const h1Match = content.match(/^#\s+(.+)$/m)
    if (h1Match) return h1Match[1].trim()
  } catch {
    // Ignore read errors
  }
  return fallback
}

function formatFallbackName(slug: string): string {
  if (slug === '05-website-building') return '網站建置'
  return slug.replace(/^\d+-/, '').replace(/-/g, ' ')
}

function buildDirectoryItems(absDir: string, urlPrefix: string, tone: BadgeTone): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(absDir)) return []

  const entries = fs.readdirSync(absDir, { withFileTypes: true })
  const dirs = entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

  const files = entries
    .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md')
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

  const items: DefaultTheme.SidebarItem[] = []

  // Child folders become collapsible groups with live automatic article count pills
  for (const dir of dirs) {
    const subAbs = path.join(absDir, dir.name)
    const subUrl = `${urlPrefix}${dir.name}/`
    const indexMd = path.join(subAbs, 'index.md')
    const hasIndex = fs.existsSync(indexMd)
    const rawLabel = hasIndex
      ? extractTitle(indexMd, formatFallbackName(dir.name))
      : formatFallbackName(dir.name)
    const subCount = countMarkdownRecursive(subAbs, false)
    const label = `<span class="aurora-sb-row"><span class="aurora-sb-name">${rawLabel}</span><span class="aurora-sb-badge tone-${tone}">${subCount} 篇</span></span>`
    const children = buildDirectoryItems(subAbs, subUrl, tone)

    items.push({
      text: label,
      ...(hasIndex ? { link: subUrl } : {}),
      collapsed: true,
      items: children,
    })
  }

  for (const file of files) {
    const slug = file.name.replace(/\.md$/, '')
    const absFile = path.join(absDir, file.name)
    const title = extractTitle(absFile, formatFallbackName(slug))
    items.push({
      text: title,
      link: `${urlPrefix}${slug}`,
    })
  }

  return items
}

export function buildDomainSidebar(
  relDir: string,
  sectionTitle: string,
  backLink = '/platform/',
  tone: BadgeTone = 'mint'
): DefaultTheme.SidebarItem[] {
  const absDir = path.join(DOCS_ROOT, relDir)
  const cleanPrefix = `/${relDir.replace(/^\/+|\/+$/g, '')}/`
  const indexMd = path.join(absDir, 'index.md')
  const hasIndex = fs.existsSync(indexMd)
  const totalCount = countMarkdownRecursive(absDir, false)

  const rootItems: DefaultTheme.SidebarItem[] = []
  if (hasIndex) {
    rootItems.push({
      text: `<span class="aurora-sb-row"><span class="aurora-sb-name">📌 領域總覽與目錄</span><span class="aurora-sb-badge tone-${tone}">${totalCount} 篇</span></span>`,
      link: cleanPrefix,
    })
  }
  rootItems.push(...buildDirectoryItems(absDir, cleanPrefix, tone))

  return [
    {
      text: '← 返回平台總覽',
      link: backLink,
    },
    {
      text: sectionTitle,
      items: rootItems,
    },
  ]
}

export function buildProjectItems(
  relDir: string,
  overviewLabel = '📌 總覽與建議路線',
  tone: BadgeTone = 'mint'
): DefaultTheme.SidebarItem[] {
  const absDir = path.join(DOCS_ROOT, relDir)
  const cleanPrefix = `/${relDir.replace(/^\/+|\/+$/g, '')}/`
  const items: DefaultTheme.SidebarItem[] = []
  if (fs.existsSync(path.join(absDir, 'index.md'))) {
    items.push({ text: overviewLabel, link: cleanPrefix })
  }
  items.push(...buildDirectoryItems(absDir, cleanPrefix, tone))
  return items
}
