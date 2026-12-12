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
const folder = 'content/works'
const works = (existsSync(folder) ? readdirSync(folder) : [])
  .filter(file => file.endsWith('.md'))
  .map(file => {
    const work = readContent(`${folder}/${file}`)
    if (!work.title && !work.draft) throw Error(`请给 ${file} 填写 title`)
    return { ...work, slug: file.slice(0, -3) }
  })
  .filter(work => !work.draft)
  .sort((a,b) => (a.order ?? Infinity) - (b.order ?? Infinity) || (b.year || 0) - (a.year || 0))

const arrow = direction => `<svg class="arrow ${direction}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12H20M13 5L20 12L13 19"/></svg>`
const external = (label, url) => /^https?:\/\//i.test(url)
  ? `<a class="external" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}${arrow('out')}</a>` : ''
const github = external('GitHub', profile.github)
const name = escape(profile.name)
const workPath = w => `works/${encodeURIComponent(w.slug)}/`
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
      <a href="${base}#work">作品</a>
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
  return `<a class="project" href="${workPath(w)}">
    <div class="cover">${w.cover ? `<img src="${escape(asset(w.cover, './'))}" alt="" ${i ? 'loading="lazy"' : ''}>` :
      `<span>${String(i+1).padStart(2,'0')}</span>`}</div>
    <div class="description">
      <div class="meta">${meta(w)}</div>
      <h3>${escape(w.title)}</h3>
      <p>${escape(w.summary)}</p>
      <span class="more">查看作品 ${arrow('out')}</span>
    </div>
  </a>`
}

const home = `
  <section class="hero">
    <div>
      <h1>Hi, I’m ${name}.</h1>
      <p>${escape(profile.intro)}</p>
      <a class="button" href="#work">浏览作品 ${arrow('down')}</a>
    </div>
    <img class="knot" src="assets/knot.webp" alt="" width="1480" height="1200" fetchpriority="high">
  </section>
  <section id="work">
    <h2>作品集<sup>${String(works.length).padStart(2,'0')}</sup></h2>
    ${works.map(card).join('\n') || '<p class="empty">新的作品正在准备中。</p>'}
  </section>
  <section id="about">
    <h2>关于我</h2>
    <div>${prose(profile.body, './')}${github}</div>
  </section>`

rmSync('dist',{recursive:true,force:true})
cpSync('assets','dist/assets',{recursive:true})
if (existsSync('uploads')) cpSync('uploads','dist/uploads',{recursive:true})
writeFileSync('dist/index.html', layout(name + ' — 个人作品集', profile.intro, './', home))

for (const w of works) {
  const content = `<article>
    <a class="back" href="../../#work">${arrow('left')} 作品集</a>
    <h1>${escape(w.title)}</h1>
    <div class="meta">${meta(w)}</div>
    ${w.cover ? `<img class="detail" src="${escape(asset(w.cover,'../../'))}" alt="${escape(w.title)}">` : ''}
    ${prose(w.body || escape(w.summary), '../../')}
    ${external('打开项目', w.link)}
  </article>`
  const path = `dist/works/${w.slug}`
  mkdirSync(path, { recursive:true })
  writeFileSync(path + '/index.html', layout(escape(w.title)+' — '+name, w.summary, '../../', content))
}
console.log(`已生成首页和 ${works.length} 个作品页`)
