import fs from 'node:fs'
import path from 'node:path'
import type { DefaultTheme } from 'vitepress'

const DOCS_ROOT = path.resolve(import.meta.dirname, '..')

function extractTitle(filePath: string, fallback: string): string {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    // Check optional YAML frontmatter title first
    const fmMatch = content.match(/^---\r?\n[\s\S]*?\btitle:\s*["']?(.+?)["']?\r?\n[\s\S]*?---/)
    if (fmMatch) return fmMatch[1].trim()
    // Fallback to first Markdown H1 heading
    const h1Match = content.match(/^#\s+(.+)$/m)
    if (h1Match) return h1Match[1].trim()
  } catch {
    // Ignore read errors
  }
  return fallback
}

function formatFallbackName(slug: string): string {
  return slug.replace(/^\d+-/, '').replace(/-/g, ' ')
}

function buildDirectoryItems(absDir: string, urlPrefix: string): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(absDir)) return []

  const entries = fs.readdirSync(absDir, { withFileTypes: true })
  const dirs = entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

  const files = entries
    .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md')
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }))

  const items: DefaultTheme.SidebarItem[] = []

  // Child folders become collapsible groups with a caret arrow `>`
  for (const dir of dirs) {
    const subAbs = path.join(absDir, dir.name)
    const subUrl = `${urlPrefix}${dir.name}/`
    const indexMd = path.join(subAbs, 'index.md')
    const hasIndex = fs.existsSync(indexMd)
    const label = hasIndex
      ? extractTitle(indexMd, formatFallbackName(dir.name))
      : formatFallbackName(dir.name)
    const children = buildDirectoryItems(subAbs, subUrl)

    items.push({
      text: label,
      ...(hasIndex ? { link: subUrl } : {}),
      collapsed: true,
      items: children,
    })
  }

  // Child markdown articles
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
  backLink = '/platform/'
): DefaultTheme.SidebarItem[] {
  const absDir = path.join(DOCS_ROOT, relDir)
  const cleanPrefix = `/${relDir.replace(/^\/+|\/+$/g, '')}/`
  const indexMd = path.join(absDir, 'index.md')
  const hasIndex = fs.existsSync(indexMd)

  const rootItems: DefaultTheme.SidebarItem[] = []
  if (hasIndex) {
    rootItems.push({
      text: '📌 領域總覽與目錄',
      link: cleanPrefix,
    })
  }
  rootItems.push(...buildDirectoryItems(absDir, cleanPrefix))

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

