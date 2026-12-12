import { readFileSync, readdirSync, mkdirSync, cpSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { parse } from 'yaml'
import { Marked } from 'marked'

const escape = (s = '') => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function readContent(path) {
  const file = readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
  const parts = file.match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/)
  if (!parts) throw Error(`请检查 ${path} 开头的两行 --- 分隔符`)
  return { ...parse(parts[1]), body: parts[2].trim() }
}

const profile = readContent('content/about.md')
function collection(type) {
  const folder = 'content/' + type
  return (existsSync(folder) ? readdirSync(folder) : [])
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const work = readContent(`${folder}/${file}`)
      if (!work.title && !work.draft) throw Error(`请给 ${file} 填写 title`)
      const slug = file.slice(0, -3)
      if (!slug || slug.startsWith('.')) throw Error(`请给 ${file} 换个文件名`)
      return { ...work, slug, type }
    })
    .filter(work => !work.draft)
    .sort((a,b) => (a.order ?? Infinity) - (b.order ?? Infinity) || (b.year || 0) - (a.year || 0))
}
const works = collection('works')
const notes = collection('notes')
const cases = collection('cases')
const projects = [...cases, ...works]
const feature = escape(profile.feature || '实习项目')
const demos = new Set(['counts','history','evaluation','orders'])

const arrow = direction => `<svg class="arrow ${direction}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12H20M13 5L20 12L13 19"/></svg>`
const external = (label, url) => /^https?:\/\//i.test(url)
  ? `<a class="external" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}${arrow('out')}</a>` : ''
const github = external('GitHub', profile.github)
const name = escape(profile.name)
const entryPath = w => `${w.type}/${encodeURIComponent(w.slug)}/`
const meta = w => [w.category, w.year].filter(Boolean).map(escape).join('<span> / </span>')
function asset(path, base) {
  return path.replace(/^\/?uploads\//, base + 'uploads/')
}
function prose(text, base) {
  const md = new Marked({walkTokens(token) {
    if (token.type === 'image' || token.type === 'link') token.href = asset(token.href, base)
  }})
  return `<div class="prose">${md.parse(text)}</div>`
}

function layout(title, description, base, content) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="icon" href="${base}assets/mark.svg">
  <link rel="stylesheet" href="${base}assets/site.css">
</head>
<body id="top">
  <header class="wrap">
    <a class="brand" href="${base}"><img src="${base}assets/mark.svg" alt="" width="32" height="32">${name}</a>
    <nav aria-label="主导航">
      ${cases.length ? `<a href="${base}#cases">实习</a>` : ''}
      <a href="${base}#work">作品</a>
      ${notes.length ? `<a href="${base}#notes">思考</a>` : ''}
      <a href="${base}#about">关于我</a>
      ${github}
    </nav>
  </header>
  <main class="wrap">${content}</main>
  <footer class="wrap"><span>© ${new Date().getFullYear()} ${name}</span><a href="#top">回到顶部 ${arrow('up')}</a></footer>
</body>
</html>`
}

function card(w, i) {
  return `<a class="project" href="${entryPath(w)}">
    <div class="cover">${w.cover ? `<img src="${escape(asset(w.cover, './'))}" alt="" ${i ? 'loading="lazy"' : ''}>` :
      `<span>${String(i+1).padStart(2,'0')}</span>`}</div>
    <div class="description">
      <h3>${escape(w.title)} ${arrow('out')}</h3>
      ${w.type === 'works' ? `<div class="meta">${meta(w)}</div>` : ''}
      <p>${escape(w.summary)}</p>
    </div>
  </a>`
}

function row(item, base = './') {
  return `<a class="row" href="${base}${entryPath(item)}">
    <span class="meta">${escape(item.category)}</span>
    <span>${escape(item.title)}</span>${arrow('out')}</a>`
}

function related(item) {
  const isNote = item.type === 'notes'
  const entries = isNote ? projects.filter(w => w.slug === item.related)
    : notes.filter(n => n.related === item.slug)
  if (!entries.length) return ''
  return `<aside><h2>${isNote ? '相关作品' : '相关思考'}</h2>
    ${entries.map(entry => row(entry, '../../')).join('')}</aside>`
}

const home = `
  <section class="hero">
    <div>
      <h1>Hi, I’m ${name}.</h1>
      <p>${escape(profile.intro)}</p>
      <div class="actions">
        <a class="button" href="#${cases.length ? 'cases' : 'work'}">${cases.length ? '看实习项目' : '浏览作品'} ${arrow('down')}</a>
        ${notes.length ? `<a class="reading" href="#notes">读我的笔记 ${arrow('right')}</a>` : ''}
      </div>
    </div>
    <img class="knot" src="assets/knot.webp" alt="" width="1480" height="1200" fetchpriority="high">
  </section>
  ${cases.length ? `<section id="cases">
    <div class="section-title"><h2>${feature}</h2><span class="meta">${escape(profile.period)}</span></div>
    <p class="overview">${escape(profile.overview)}</p>
    <div class="gallery">${cases.map(card).join('')}</div>
  </section>` : ''}
  <section id="work">
    <h2>个人作品<sup>${String(works.length).padStart(2,'0')}</sup></h2>
    <div class="gallery">${works.map(card).join('\n') || '<p class="empty">新的作品正在准备中。</p>'}</div>
  </section>
  ${notes.length ? `<section id="notes">
    <h2>思考<sup>${String(notes.length).padStart(2,'0')}</sup></h2>
    <div>${notes.map(note => row(note)).join('')}</div>
  </section>` : ''}
  <section id="about">
    <h2>关于我</h2>
    <div>${prose(profile.body, './')}${github}</div>
  </section>`

rmSync('dist',{recursive:true,force:true})
cpSync('assets','dist/assets',{recursive:true})
if (existsSync('uploads')) cpSync('uploads','dist/uploads',{recursive:true})
writeFileSync('dist/index.html', layout(name + ' — 个人作品集', profile.intro, './', home))

for (const w of [...projects, ...notes]) {
  const isNote = w.type === 'notes'
  const isCase = w.type === 'cases'
  const index = cases.indexOf(w)
  const next = cases[index + 1]
  const content = `<article class="${isNote ? 'note' : 'work'}">
    <a class="back" href="../../#${isNote ? 'notes' : isCase ? 'cases' : 'work'}">${arrow('left')} ${isNote ? '思考' : isCase ? feature : '个人作品'}</a>
    <h1>${escape(w.title)}</h1>
    <div class="byline"><div class="meta">${isCase ? feature + ' · ' : ''}${meta(w)}</div>
      ${external(escape(w.linkLabel || '打开项目'), w.link)}</div>
    ${isCase ? `<p class="question">${escape(w.summary)}</p>` : ''}
    ${demos.has(w.demo) ? `<div data-demo="${w.demo}"></div><script defer src="../../assets/demos.js"></script>` :
      w.cover ? `<img class="detail" src="${escape(asset(w.cover,'../../'))}" alt="">` : ''}
    ${prose(w.body || escape(w.summary), '../../')}
    ${related(w)}
    ${isCase ? `<a class="next" href="${next ? '../../' + entryPath(next) : '../../#work'}">${next ? '下一篇 · ' + escape(next.title) : '看个人作品'} ${arrow('right')}</a>` : ''}
  </article>`
  const path = `dist/${w.type}/${w.slug}`
  mkdirSync(path, { recursive:true })
  writeFileSync(path + '/index.html', layout(escape(w.title)+' — '+name, w.summary || w.body.split('\n')[0], '../../', content))
}
console.log(`已生成首页、${cases.length} 篇案例、${works.length} 个作品页和 ${notes.length} 篇思考`)
