#!/usr/bin/env node
// 构建前校验：frontmatter 必填、slug 唯一（跨集合）、demo 白名单、cover 存在、本地链接不断、日期格式。
// 失败时退出码 1，workflow 在 npm run build 前执行本脚本。
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { parse } from 'yaml'

const errors = []
const fail = msg => errors.push(msg)
const DEMOS = new Set(['counts', 'orders', 'threshold', 'capacity'])
const PATHS = new Set(['数据与口径', 'AI 与协作', '写与学', '其他'])
function readContent(path) {
  const file = readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
  const m = file.match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/)
  if (!m) { fail(`${path}: 缺少 frontmatter 分隔符`); return { body: '' } }
  try { const d = { ...parse(m[1]) }; if (d.date instanceof Date) d.date = d.date.toISOString().slice(0,10); return { ...d, body: m[2] } } catch (e) { fail(`${path}: YAML 解析失败 ${e.message}`); return { body: '' } }
}
const seen = new Map()
function checkCollection(type, required) {
  const folder = `content/${type}`
  if (!existsSync(folder)) return []
  return readdirSync(folder).filter(f => f.endsWith('.md')).map(file => {
    const rel = `${folder}/${file}`, w = readContent(rel), slug = file.slice(0, -3)
    if (seen.has(slug)) fail(`${rel}: slug 与 ${seen.get(slug)} 冲突（cases/works/notes 必须互不重名）`)
    seen.set(slug, rel)
    if (w.draft) return { ...w, slug, type, rel }
    for (const k of required) if (w[k] === undefined || w[k] === '') fail(`${rel}: 缺少必填字段 ${k}`)
    if (w.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(w.date))) fail(`${rel}: date 格式应为 YYYY-MM-DD`)
    if (w.demo && !DEMOS.has(w.demo)) fail(`${rel}: demo「${w.demo}」不在白名单 counts/orders/threshold/capacity`)
    if (w.cover) {
      const p = String(w.cover).replace(/^\//, '')
      if (!existsSync(p)) fail(`${rel}: cover 文件不存在 ${w.cover}`)
    }
    if (type === 'notes' && w.topic && !PATHS.has(w.topic)) fail(`${rel}: topic「${w.topic}」不在三条路径内`)
    return { ...w, slug, type, rel }
  }).filter(w => !w.draft)
}
const works = checkCollection('works', ['title', 'date'])
const notes = checkCollection('notes', ['title', 'date', 'summary'])
const cases = checkCollection('cases', ['title', 'date', 'summary', 'stage', 'coverAlt', 'evidence'])
for (const c of cases) if (c.cover && !c.coverAlt) fail(`${c.rel}: 有 cover 的案例必须填 coverAlt`)
const about = readContent('content/about.md')
for (const k of ['name', 'intro', 'positioning']) if (!about[k]) fail(`content/about.md: 缺少必填字段 ${k}`)
const slugs = new Set([...works, ...cases, ...notes].map(w => w.slug))
// 本地链接：正文里的站内相对链接必须指向存在页面（../、../../、./ 与 / 开头站内链接）
const linkRe = /\]\(([^)\s]+)\)/g
function checkLinks(item) {
  for (const m of String(item.body || '').matchAll(linkRe)) {
    const href = m[1]
    if (/^(https?:|mailto:|#)/i.test(href)) continue
    const clean = href.split('#')[0].split('?')[0]
    if (!clean || clean.startsWith('/uploads/')) continue
    const target = clean.replace(/^\.\.\//g, '').replace(/^\.\//g, '').replace(/\/$/, '')
    const seg = target.split('/').filter(Boolean)
    if (seg.length === 0) continue
    if (seg[0] === 'notes' && seg.length === 1) continue
    if (['cases', 'works', 'notes'].includes(seg[0]) && seg[1] && !slugs.has(decodeURIComponent(seg[1]))) {
      fail(`${item.rel}: 本地链接断裂 ${href}`)
    }
  }
}
;[...works, ...notes, ...cases].forEach(checkLinks)
if (errors.length) {
  console.error('校验失败：')
  for (const e of errors) console.error(' - ' + e)
  process.exit(1)
}
console.log(`校验通过：${cases.length} 案例、${works.length} 作品、${notes.length} 笔记`)
