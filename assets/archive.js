const input = document.querySelector('.lookup input')
const filters = [...document.querySelectorAll('[data-filter]')]
const entries = [...document.querySelectorAll('.entry')]
const empty = document.querySelector('.results .empty')
const normalize = s => s.normalize('NFKC').toLowerCase()
const texts = entries.map(a => normalize(a.textContent + ' ' + a.dataset.text))
const params = new URLSearchParams(location.search)
let topic = params.get('topic') || ''
if (!filters.some(el => el.dataset.filter === topic)) topic = ''
input.value = params.get('q') || ''

function filter() {
  const words = normalize(input.value.trim()).split(/\s+/)
  let count = 0
  for (const el of filters) el.setAttribute('aria-pressed', String(el.dataset.filter === topic))
  entries.forEach((el,i) => {
    el.hidden = Boolean(topic && el.dataset.topic !== topic) || !words.every(word => texts[i].includes(word))
    if (!el.hidden) count++
  })
  empty.hidden = count > 0
  document.querySelector('.archive sup').textContent = count
  const url = new URL(location.href)
  for (const [key,value] of [['topic',topic],['q',input.value.trim()]]) {
    if (value) url.searchParams.set(key,value)
    else url.searchParams.delete(key)
  }
  if (url.href !== location.href) history.replaceState(null,'',url)
}
input.addEventListener('input', filter)
for (const button of filters) button.onclick = () => {
  topic = button.dataset.filter
  filter()
  if (document.querySelector('.library').getBoundingClientRect().top < 0) window.scrollTo(0,0)
}
empty.querySelector('button').onclick = () => {
  input.value = ''
  topic = ''
  filter()
  input.focus()
}
document.querySelector('.filters').hidden = false
document.querySelector('.lookup').hidden = false
filter()
