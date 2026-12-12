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
const demos = new Set(['counts','history','evaluation','orders','visits','discovery','search','capacity'])
const topic = note => note.topic || '其他'
const topics = [...new Set(notes.map(topic))]
const journal = cases.length && notes.find(n => n.slug === profile.journal)
const duration = item => Math.max(1, Math.ceil(item.body.replace(/\s/g,'').length / 380)) + ' 分钟'
const excerpt = item => item.summary || item.body.split(/\n\n/).find(p => !p.startsWith('#'))?.replace(/[*_`>]/g,'').slice(0,100) || ''
const headline = title => String(title).split(/(?<=[，？。])/u)
  .map(part => `<span class="phrase">${escape(part)}</span>`).join('')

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

const siteURL = 'https://ste1venn.github.io/Javen-s-Web/'
function layout(title, description, base, content, path = '') {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${siteURL}${path}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${siteURL}${path}">
  <meta property="og:type" content="${base === '../../' ? 'article' : 'website'}">
  <meta property="og:image" content="${siteURL}assets/knot.webp">
  <link rel="icon" href="${base}assets/mark.svg">
  <link rel="stylesheet" href="${base}assets/site.css">
</head>
<body id="top">
  <header class="wrap">
    <a class="brand" href="${base}"><img src="${base}assets/mark.svg" alt="" width="32" height="32">${name}</a>
    <nav aria-label="主导航">
      ${cases.length ? `<a href="${base}#cases">实习</a>` : ''}
      <a href="${base}#work">作品</a>
      ${notes.length ? `<a href="${base}notes/">思考</a>` : ''}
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
    <div class="cover">${w.type === 'cases' ? `<small>${String(i+1).padStart(2,'0')}</small>` : ''}${w.cover ? `<img src="${escape(asset(w.cover, './'))}" alt="" ${i ? 'loading="lazy"' : ''}>` :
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

const connected = (note, project) => String(note.related || '').split(/[,，]/).some(id => id.trim() === project.slug)
function related(item) {
  const isNote = item.type === 'notes'
  const entries = isNote ? projects.filter(w => connected(item,w))
    : notes.filter(n => connected(n,item))
  if (!entries.length) return ''
  return `<aside><h2>${isNote ? '相关项目' : '相关思考'}</h2>
    ${entries.map(entry => row(entry, '../../')).join('')}</aside>`
}

function readingShelf(t) {
  const group = notes.filter(n => topic(n) === t)
  const [lead,...others] = group.filter(n => n !== journal).slice(0,3)
  if (!lead) return ''
  return `<section class="shelf">
    <h3><a class="reading" href="notes/?topic=${encodeURIComponent(t)}">${escape(t)} <span>${group.length} 篇</span>${arrow('right')}</a></h3>
    <a class="pick" href="${entryPath(lead)}"><h4>${headline(lead.title)}</h4><p>${escape(excerpt(lead))}</p></a>
    ${others.map(n => `<a class="more" href="${entryPath(n)}">${escape(n.title)}${arrow('out')}</a>`).join('')}
  </section>`
}

const home = `
  <section class="hero">
    <div>
      <h1>Hi, I’m ${name}.</h1>
      <p>${escape(profile.intro)}</p>
      <div class="actions">
        <a class="button" href="#${cases.length ? 'cases' : 'work'}">${cases.length ? '看实习项目' : '浏览作品'} ${arrow('down')}</a>
        ${notes.length ? `<a class="reading" href="notes/">读我的笔记 ${arrow('right')}</a>` : ''}
      </div>
    </div>
    <img class="knot" src="assets/knot.webp" alt="" width="1480" height="1200" fetchpriority="high">
  </section>
  ${cases.length ? `<section id="cases">
    <div class="section-title"><h2>${feature}</h2><span class="meta">${escape(profile.period)}</span></div>
    <p class="overview">${escape(profile.overview)}</p>
    ${journal ? `<a class="journal" href="${entryPath(journal)}">
      <div><div class="meta">${escape(journal.category)} &nbsp; / &nbsp; ${duration(journal)}</div>
        <h3><span>${headline(journal.title)}</span></h3></div>
      <p>${escape(excerpt(journal))}</p>${arrow('right')}</a>` : ''}
    <div class="gallery">${cases.map(card).join('')}</div>
  </section>` : ''}
  <section id="work">
    <h2>个人作品<sup>${String(works.length).padStart(2,'0')}</sup></h2>
    <div class="gallery">${works.map(card).join('\n') || '<p class="empty">新的作品正在准备中。</p>'}</div>
  </section>
  ${notes.length ? `<section id="notes">
    <div class="section-title"><h2>思考选读</h2>
      <a class="reading" href="notes/">全部 ${notes.length} 篇 ${arrow('right')}</a></div>
    <div class="shelves">${topics.map(readingShelf).join('')}</div>
  </section>` : ''}
  <section id="about">
    <h2>关于我</h2>
    <div>${prose(profile.body, './')}${github}</div>
  </section>`

rmSync('dist',{recursive:true,force:true})
cpSync('assets','dist/assets',{recursive:true})
if (existsSync('uploads')) cpSync('uploads','dist/uploads',{recursive:true})
writeFileSync('dist/index.html', layout(name + ' — 个人作品集', profile.intro, './', home))

const archive = `<section class="archive">
  <div class="section-title"><h1>思考<sup aria-live="polite">${notes.length}</sup></h1>
    <label class="lookup" hidden><svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" placeholder="搜索标题和正文" aria-label="搜索标题和正文"></label>
  </div>
  <div class="library">
    <div class="filters" role="group" aria-label="按主题筛选" hidden>
      ${['',...topics].map(t => `<button data-filter="${escape(t)}">${escape(t || '全部')}<small>${t ? notes.filter(n => topic(n) === t).length : notes.length}</small></button>`).join('')}
    </div>
    <div class="results">
      ${notes.map(n => `<a class="entry" href="../${entryPath(n)}" data-topic="${escape(topic(n))}" data-text="${escape(n.body)}">
        <div class="meta">${escape(topic(n))} <span>/</span> ${escape(n.category)} · ${duration(n)}</div>
        <h2><span>${headline(n.title)}</span> ${arrow('out')}</h2><p>${escape(excerpt(n))}</p>
      </a>`).join('')}
      <p class="empty" hidden>没有匹配的笔记。<button>清空筛选</button></p>
    </div>
  </div>
  <script src="../assets/archive.js" defer></script>
</section>`
mkdirSync('dist/notes',{recursive:true})
writeFileSync('dist/notes/index.html', layout('思考 — '+name, topics.join('、'), '../', archive, 'notes/'))

function detail(w) {
  const isNote = w.type === 'notes'
  const isCase = w.type === 'cases'
  const siblings = isNote ? notes.filter(note => topic(note) === topic(w)) : isCase ? cases : works
  const index = siblings.indexOf(w)
  const next = siblings[index + 1]
  const back = isNote ? 'notes/' : isCase ? '#cases' : '#work'
  const backLabel = isNote ? '全部思考' : isCase ? feature : '个人作品'
  const end = isCase ? '#work' : isNote ? 'notes/' : notes.length ? 'notes/' : '#work'
  const endLabel = end === 'notes/' ? '浏览全部思考' : '看个人作品'
  const kind = isNote ? 'note' : isCase ? 'study' : 'work'
  const heading = isCase ? `${String(index+1).padStart(2,'0')} &nbsp; / &nbsp; ${escape(w.category)}` :
    isNote ? `${escape(topic(w))} &nbsp; / &nbsp; ${escape(w.category)}` : meta(w)
  const image = w.cover ? `<img class="detail" src="${escape(asset(w.cover,'../../'))}" alt="">` : ''
  const intro = `<div class="intro">
    <div class="meta">${heading}${isNote ? ' · '+duration(w) : ''}</div>
    <h1>${headline(w.title)}</h1>
    ${w.summary ? `<p class="question">${escape(w.summary)}</p>` : ''}
    ${w.outcome ? `<p class="outcome">${escape(w.outcome)}</p>` : ''}
    ${w.status ? `<div class="status">${escape(w.status)}</div>` : ''}
    ${external(escape(w.linkLabel || '打开项目'), w.link)}
  </div>`
  return `<article class="${kind}">
    <a class="back" href="../../${back}">${arrow('left')} ${backLabel}</a>
    <div class="lead${image ? ' illustrated' : ''}">${intro}${image}</div>
    <div class="reading-column">
    ${demos.has(w.demo) ? `<div data-demo="${w.demo}"></div><script type="module" src="../../assets/demos.js"></script>` :
      ''}
    ${prose(w.body || escape(w.summary), '../../')}
    ${related(w)}
    <a class="next" href="../../${next ? entryPath(next) : end}">${next ? '下一篇 · ' + escape(next.title) : endLabel} ${arrow('right')}</a>
    </div>
    <script type="module" src="../../assets/reader.js"></script>
  </article>`
}
for (const w of [...projects, ...notes]) {
  const path = `dist/${w.type}/${w.slug}`
  mkdirSync(path, { recursive:true })
  writeFileSync(path + '/index.html', layout(escape(w.title)+' — '+name, excerpt(w), '../../', detail(w), entryPath(w)))
}
const locations = ['', 'notes/', ...projects.map(entryPath), ...notes.map(entryPath)]
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map(path => `  <url><loc>${siteURL}${path}</loc></url>`).join('\n')}
</urlset>\n`)
console.log(`已生成首页、${cases.length} 篇案例、${works.length} 个作品页和 ${notes.length} 篇思考`)
