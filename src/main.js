import entries from '../data/memes.json'
import lessons from '../data/lessons.json'
import book from '@phosphor-icons/core/assets/regular/book-open-text.svg?raw'
import heart from '@phosphor-icons/core/assets/regular/heart.svg?raw'
import play from '@phosphor-icons/core/assets/fill/play-fill.svg?raw'
import refresh from '@phosphor-icons/core/assets/regular/arrows-clockwise.svg?raw'
import search from '@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw'
import download from '@phosphor-icons/core/assets/regular/download-simple.svg?raw'
import close from '@phosphor-icons/core/assets/regular/x.svg?raw'
import copy from '@phosphor-icons/core/assets/regular/copy-simple.svg?raw'
import arrow from '@phosphor-icons/core/assets/regular/arrow-up-right.svg?raw'
import right from '@phosphor-icons/core/assets/regular/arrow-right.svg?raw'
import link from '@phosphor-icons/core/assets/regular/link-simple.svg?raw'

const repo = 'https://github.com/r0eXpeR/say-it-well'
// 字段名对应 .github/ISSUE_TEMPLATE 里各表单的 id，GitHub 会据此预填。
const issueUrl = (template, fields) => `${repo}/issues/new?${new URLSearchParams({ template, ...fields })}`

const $ = selector => document.querySelector(selector)
const icons = { book, heart, play, refresh, search, download }
for (const node of document.querySelectorAll('[data-icon]')) {
  node.innerHTML = icons[node.dataset.icon]
  node.setAttribute('aria-hidden', 'true')
}

const menu = $('.menu')
const navLinks = [...document.querySelectorAll('nav a')]
function setMenu(open) {
  document.body.classList.toggle('menu-open', open)
  $('main').inert = open
  $('footer').inert = open
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? '收起菜单' : '展开菜单')
}
menu.onclick = () => setMenu(!document.body.classList.contains('menu-open'))
$('header').addEventListener('click', e => {
  if (e.target.closest('a, .join')) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(min-width: 761px)').onchange = () => setMenu(false)

// 每日按本地日期轮换。词条和首页共用同一份练习内容。
const today = new Date()
let daily = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000) % entries.length
function showDaily() {
  const {term, say} = entries[daily]
  $('#before').textContent = '“' + term + '”'
  $('#after').textContent = '“' + say + '”'
  $('#daily-term').setAttribute('aria-label', '查看热梗解释：' + term)
}
showDaily()
$('#next').onclick = () => {
  daily = (daily + 1) % entries.length
  showDaily()
}

const film = $('#film')
const contribute = $('#contribute')
const form = $('form')
const formStatus = $('form [role="status"]')
const video = $('video')
for (const dialog of document.querySelectorAll('dialog')) {
  const button = document.createElement('button')
  button.className = 'close'
  button.setAttribute('aria-label', '关闭')
  button.innerHTML = close
  function dismiss() {
    if (dialog === film) stopFilm()
    dialog.close()
  }
  button.onclick = dismiss
  dialog.prepend(button)
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dismiss()
  })
}
const hint = $('#media-hint')
let requestNumber = 0
let slowTimer
function playFilm(time = 0) {
  if (film.open) return
  film.showModal()
  const request = ++requestNumber
  $('#media-error').hidden = hint.hidden = true
  if (video.error) video.load()

  // 从词条进入时保留两秒上下文，普通播放再次打开时从暂停处继续。
  const seek = () => {
    if (request !== requestNumber || !film.open) return
    if (time) video.currentTime = Math.max(0, time - 2)
    else if (video.ended) video.currentTime = 0
  }
  if (video.readyState >= 1) seek()
  else video.onloadedmetadata = seek
  slowTimer = setTimeout(() => {
    if (!film.open || request !== requestNumber || video.error) return
    hint.textContent = '短片正在缓冲，请稍候。'
    hint.hidden = false
  }, 1200)
  video.play().catch(error => {
    if (request !== requestNumber || !film.open) return
    clearTimeout(slowTimer)
    if (error.name === 'NotAllowedError') {
      hint.textContent = '请点播放器上的播放按钮继续观看。'
      hint.hidden = false
    } else if (error.name !== 'AbortError') {
      hint.hidden = true
      $('#media-error').hidden = false
    }
  })
}
for (const trigger of document.querySelectorAll('[data-open]')) {
  trigger.onclick = () => {
    const dialog = document.getElementById(trigger.dataset.open)
    if (dialog === contribute) prepareForm()
    if (dialog === film) playFilm()
    else if (!dialog.open) dialog.showModal()
  }
}
function stopFilm() {
  ++requestNumber
  clearTimeout(slowTimer)
  video.onloadedmetadata = null
  video.pause()
}
film.onclose = () => {
  // close 事件异步送达，此时用户可能已经重新打开短片。
  if (!film.open) stopFilm()
}
window.addEventListener('pagehide', stopFilm)
video.onplaying = () => {
  if (!film.open) return stopFilm()
  clearTimeout(slowTimer)
  hint.hidden = true
}
video.onerror = () => {
  clearTimeout(slowTimer)
  hint.hidden = true
  $('#media-error').hidden = false
}

const filters = $('.filters')
const list = $('.entries')
const query = $('#query')
const sheet = $('#entry')
// 手机单列展示，每页少放一些，避免翻页按钮离得太远。
const pageSize = matchMedia('(max-width: 760px)').matches ? 6 : 12
const clipCount = entries.filter(item => item.time).length
const sources = [['全部', entries.length], ['短片原梗', clipCount], ['片外热梗', entries.length - clipCount]]
const types = [...new Set(entries.map(item => item.type))]
// 默认先展示几种语气温和的例子。单独筛选短片时保留字幕顺序。
const featured = ['wo-de-cp-zhi-neng-he', 'na-za-le', 'wo-le-ge-dou']
let sourceIndex = 0
let category = ''
let matches = []
let page = 0
let current = 0
let browsing = []

$('#dictionary-count').textContent = '收录 ' + entries.length + ' 条网络热梗'
filters.innerHTML = `
  <div class="sources" role="group" aria-label="来源">
    ${sources.map(([name, count], i) => `<button data-source="${i}">${name}<small>${count}</small></button>`).join('')}
  </div>
  <div class="types" role="group" aria-label="用法，再点一次取消">
    ${types.map(name => `<button data-type="${name}">${name}</button>`).join('')}
  </div>`

filters.onclick = e => {
  const button = e.target.closest('button')
  if (!button) return
  if (button.dataset.source != null) sourceIndex = Number(button.dataset.source)
  else category = category === button.dataset.type ? '' : button.dataset.type
  filterEntries()
}
// 先查梗名和流传写法，再查释义和用法。改写示例里都是日常用语，不参与搜索。
const normalize = text => text.normalize('NFKC').toLowerCase()
  .replace(/[\p{P}\s]/gu, '').replaceAll('边儿', '边').replaceAll('零', '0')
const index = entries.map(item => ({
  item,
  names: [item.term, ...item.aliases].map(normalize).filter(Boolean),
  about: normalize(item.type + item.meaning)
}))
const featuredEntries = featured.map(id => entries.find(item => item.id === id)).filter(Boolean)
const spotlight = [...featuredEntries, ...entries.filter(item => !item.time).slice(0, 3)]
const defaultOrder = [...spotlight, ...entries.filter(item => !spotlight.includes(item))]
const stamp = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
const pagePicker = $('#pick-page')
const empty = $('.empty')
const chips = [...filters.querySelectorAll('button')]
const cards = Array.from({length:pageSize}, () => {
  const button = document.createElement('button')
  button.className = 'card'
  button.setAttribute('aria-haspopup','dialog')
  button.innerHTML = `<span class="meta"><span class="category"></span><span class="time">${play}<span></span></span></span>
    <i aria-hidden="true">${arrow}</i><strong></strong><span></span>`
  list.append(button)
  return {
    button,
    tag: button.querySelector('.category'),
    icon: button.querySelector('.time svg'),
    time: button.querySelector('.time span'),
    title: button.querySelector('strong'),
    meaning: button.lastElementChild
  }
})
let previousKey
function filterEntries() {
  const term = normalize(query.value)
  const key = [term,sourceIndex,category].join('|')
  if (key === previousKey) return
  previousKey = key
  for (const chip of chips) {
    const selected = chip.dataset.source !== undefined ? Number(chip.dataset.source) === sourceIndex : chip.dataset.type === category
    chip.setAttribute('aria-pressed', selected)
  }
  if (!sourceIndex && !category && !term) matches = defaultOrder
  else {
    const exact = [], aliases = [], partial = [], related = []
    for (const {item, names, about} of index) {
      if (sourceIndex && Boolean(item.time) !== (sourceIndex === 1)) continue
      if (category && category !== item.type) continue
      if (!term || names[0] === term) exact.push(item)
      else if (names.includes(term)) aliases.push(item)
      else if (names.some(name => name.includes(term))) partial.push(item)
      else if (term.length > 1 && about.includes(term)) related.push(item)
    }
    matches = [...exact, ...aliases, ...partial, ...related]
  }
  const pages = Math.ceil(matches.length / pageSize)
  if (pagePicker.options.length !== pages) {
    pagePicker.replaceChildren(...Array.from({ length:pages }, (_,i) => new Option(`${i+1} / ${pages} 页`, i)))
  }
  renderPage(0)
}
function renderPage(number) {
  const count = matches.length
  page = Math.max(0, Math.min(number, Math.ceil(count / pageSize)-1))
  const start = page * pageSize
  cards.forEach(({button, tag, icon, time, title, meaning}, i) => {
    const item = matches[start+i]
    button.hidden = !item
    if (!item) {
      button.removeAttribute('data-id')
      return
    }
    button.dataset.id = start+i
    tag.className = 'category tone-' + types.indexOf(item.type)
    tag.textContent = item.type
    icon.style.display = item.time ? '' : 'none'
    time.textContent = item.time ? stamp(item.time) : '片外热梗'
    title.textContent = item.term
    meaning.textContent = item.meaning
  })
  list.hidden = !count
  empty.hidden = Boolean(count)
  $('#prev-page').disabled = !page
  $('#next-page').disabled = start + pageSize >= count
  $('#prev-page').hidden = $('#next-page').hidden = pagePicker.hidden = count <= pageSize
  pagePicker.selectedIndex = page
  $('#page-status').textContent = `共 ${count} 条`
}
$('#clear-search').onclick = () => {
  query.value = ''
  sourceIndex = 0
  category = ''
  filterEntries()
  query.focus()
}
$('#suggest').onclick = () => {
  prepareForm(query.value.trim())
  contribute.showModal()
}
filterEntries()
query.addEventListener('compositionend', filterEntries)
query.oninput = event => { if (!event.isComposing) filterEntries() }
query.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) query.blur()
}
function goToPage(number) {
  if (!Number.isInteger(number) || number < 0 || number*pageSize >= matches.length || number === page) return
  const move = filters.getBoundingClientRect().top < $('header').offsetHeight
  renderPage(number)
  // 手机的单列列表较长，直接定位到同一排筛选按钮，避免穿过整屏内容。
  if (move) filters.scrollIntoView({block:'start', behavior:'instant'})
  cards[0].button.focus({preventScroll:true})
}
$('#prev-page').onclick = () => goToPage(page - 1)
$('#next-page').onclick = () => goToPage(page + 1)
pagePicker.onchange = () => goToPage(pagePicker.selectedIndex)

const body = $('.entry-body')
const mainClip = $('#main-clip')
const extraClip = $('#extra-clip')
const citation = $('#source-link')
const answers = [...document.querySelectorAll('.alternatives > div')].map(box => {
  const button = box.querySelector('button')
  button.insertAdjacentHTML('afterbegin', copy)
  return { line:box.querySelector('p'), label:button.querySelector('span') }
})
mainClip.insertAdjacentHTML('afterbegin', play)
extraClip.insertAdjacentHTML('afterbegin', play)
citation.insertAdjacentHTML('beforeend', arrow)
mainClip.onclick = () => playFilm(browsing[current].time)
extraClip.onclick = () => playFilm(browsing[current].revisit)
function showReference(item) {
  mainClip.hidden = !item.time
  extraClip.hidden = !item.revisit
  citation.hidden = Boolean(item.time)
  if (item.time) {
    mainClip.lastElementChild.textContent = '回看短片 ' + stamp(item.time)
    if (item.revisit) extraClip.lastElementChild.textContent = '爷爷的说法 ' + stamp(item.revisit)
  } else {
    citation.href = item.source.url
    citation.firstElementChild.textContent = item.source.title
  }
}

// 每条热梗都有独立地址，可以直接发给别人。
const entryUrl = id => location.origin + location.pathname + '#meme/' + id
const copyLink = $('#copy-link')
const fixLink = $('#fix-link')
copyLink.insertAdjacentHTML('afterbegin', link)
copyLink.onclick = async () => {
  const copiedVersion = version
  const url = entryUrl(browsing[current].id)
  try {
    await navigator.clipboard.writeText(url)
    if (version === copiedVersion) copyLink.lastElementChild.textContent = '链接已复制'
  } catch {
    if (version === copiedVersion) copyLink.lastElementChild.textContent = '请从地址栏复制'
  }
}

let version = 0
function showEntry(number) {
  const item = browsing[number]
  if (!item || film.open) return
  const wasScrolled = sheet.open && body.scrollTop > 0
  current = number
  version++
  $('#entry .label').textContent = item.type
  $('#entry-heading').textContent = item.term
  $('.meaning').textContent = item.meaning
  $('.context').textContent = item.scene
  showReference(item)
  copyLink.lastElementChild.textContent = '复制链接'
  fixLink.href = issueUrl('fix-entry.yml', { title: '[纠错] ' + item.term, entry: item.term })
  history.replaceState(null, '', '#meme/' + item.id)
  answers[0].line.textContent = item.say
  answers[1].line.textContent = item.reply
  for (const {label} of answers) label.textContent = '复制'
  $('.entry-nav').hidden = browsing.length === 1
  $('#entry-status').textContent = `${current+1} / ${browsing.length}`
  $('#prev-term').disabled = current === 0
  $('#next-term').disabled = current === browsing.length - 1
  if (!sheet.open) sheet.showModal()
  if (wasScrolled) body.scrollTop = 0
}
sheet.addEventListener('close', () => {
  if (!sheet.open && location.hash.startsWith('#meme/')) history.replaceState(null, '', location.pathname + location.search)
})
function openFromHash() {
  if (!location.hash.startsWith('#meme/')) return
  const position = entries.findIndex(item => item.id === location.hash.slice(6))
  if (position < 0) return
  browsing = entries
  showEntry(position)
}
window.addEventListener('hashchange', openFromHash)
$('.alternatives').onclick = async event => {
  const button = event.target.closest('button')
  if (!button) return
  const line = button.previousElementSibling
  const label = button.querySelector('span')
  const copiedVersion = version
  try {
    await navigator.clipboard.writeText(line.textContent)
    if (version === copiedVersion) label.textContent = '已复制'
  } catch {
    if (version !== copiedVersion || !sheet.open) return
    const range = document.createRange()
    range.selectNodeContents(line)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    label.textContent = '手动复制'
  }
}
$('#daily-term .label').insertAdjacentHTML('beforeend', arrow)
$('#daily-term').onclick = () => {
  browsing = entries
  showEntry(daily)
}
list.onclick = event => {
  const card = event.target.closest('[data-id]')
  if (!card) return
  browsing = matches
  showEntry(Number(card.dataset.id))
}
$('#prev-term').onclick = () => showEntry(current - 1)
$('#next-term').onclick = () => showEntry(current + 1)
sheet.onkeydown = event => {
  if (film.open || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowRight') showEntry(current + 1)
  if (event.key === 'ArrowLeft') showEntry(current - 1)
}

// 只响应明确的横向滑动。给系统返回、正文滚动和文字选择留出空间。
let origin
body.addEventListener('touchstart', event => {
  const touch = event.touches[0]
  origin = event.touches.length === 1 && touch.clientX > 24 && touch.clientX < innerWidth - 24
    && !event.target.closest('a,button') ? touch : null
}, {passive:true})
body.addEventListener('touchcancel', () => { origin = null })
body.addEventListener('touchend', event => {
  if (!origin) return
  const start = origin
  origin = null
  if (event.touches.length || !window.getSelection().isCollapsed) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  if (Math.abs(dx) > Math.max(60, Math.abs(dy)*2)) showEntry(current + (dx < 0 ? 1 : -1))
}, {passive:true})

// 词条和场景来自公开投稿，一律按纯文本写入页面。
function element(name, text) {
  const node = document.createElement(name)
  node.textContent = text
  return node
}
function chooseLesson(lesson) {
  for (const button of $('.scenes').children) button.setAttribute('aria-pressed', button.textContent === lesson.title)
  const steps = document.createElement('ol')
  for (const { title, line } of lesson.steps) {
    const step = document.createElement('li')
    step.append(element('strong', title), element('p', line))
    steps.append(step)
  }
  $('#lesson').replaceChildren(element('h3', lesson.title), element('p', lesson.context), steps)
}
for (const lesson of lessons) {
  const button = document.createElement('button')
  button.textContent = lesson.title
  button.insertAdjacentHTML('beforeend', right)
  button.onclick = () => chooseLesson(lesson)
  $('.scenes').append(button)
}
chooseLesson(lessons[0])

const isMeme = () => form.elements.kind.value === 'meme'
function updateForm() {
  $('#source-field').hidden = !isMeme()
  $('#original-label').textContent = isMeme() ? '热梗原话' : '脱口而出的话'
}
function prepareForm(term) {
  if (term) {
    form.elements.kind.value = 'meme'
    form.elements.original.value = term
    form.elements.original.setCustomValidity('')
  }
  formStatus.textContent = ''
  updateForm()
}
form.onchange = updateForm
form.oninput = e => {
  if (e.target.required) e.target.setCustomValidity(e.target.value.trim() ? '' : '请输入内容')
  formStatus.textContent = ''
}
form.onsubmit = event => {
  event.preventDefault()
  const data = new FormData(form)
  const [scene, original, rewrite, source] = ['scene', 'original', 'rewrite', 'source'].map(name => data.get(name).trim())
  if (event.submitter?.value !== 'save') {
    const url = isMeme()
      ? issueUrl('new-meme.yml', { title: '[新热梗] ' + original, term: original, scene, say: rewrite, source })
      : issueUrl('dialogue.yml', { title: '[对话案例] ' + scene, scene, original, rewrite })
    window.open(url, '_blank', 'noopener')
    formStatus.textContent = '已打开 GitHub，请在新页面检查内容后提交。'
    return
  }
  const draft = [isMeme() ? '# 好好说话 · 新热梗' : '# 好好说话 · 对话案例', '## 场景', scene, '## 原句', original,
    '## 换个说法', rewrite, ...(isMeme() && source ? ['## 来源', source] : [])].join('\n\n')
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(new Blob([draft], {type:'text/markdown;charset=utf-8'}))
  anchor.download = isMeme() ? '好好说话-新热梗.md' : '好好说话-对话案例.md'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
  formStatus.textContent = '已生成稿件，请在浏览器下载记录中查看。'
}

const sections = navLinks.map(link => $(link.hash))
const words = [...document.querySelectorAll('.motto span')]
const motto = $('.motto')
let scheduled = false
let activeSection = 0
let litCount = 0
function updatePosition() {
  scheduled = false
  const height = innerHeight
  let active = 0
  for (let i = sections.length-1; i > 0; i--) {
    if (sections[i].getBoundingClientRect().top < height * .35) {
      active = i
      break
    }
  }
  // 先读位置，再写入本帧真正发生变化的状态。
  const start = litCount < words.length ? motto.getBoundingClientRect().top : 0
  if (activeSection !== active) {
    navLinks[activeSection].removeAttribute('aria-current')
    navLinks[active].setAttribute('aria-current', 'location')
    activeSection = active
  }
  while (litCount < words.length && start + litCount * 24 < height * .86) {
    words[litCount++].classList.add('lit')
  }
}
function queueUpdate() {
  if (!scheduled) requestAnimationFrame(updatePosition)
  scheduled = true
}
window.addEventListener('scroll', queueUpdate, {passive:true})
window.addEventListener('resize', queueUpdate)
updatePosition()
const observer = new IntersectionObserver(items => {
  for (const item of items) {
    if (!item.isIntersecting) continue
    if (item.boundingClientRect.top > innerHeight * .75) item.target.classList.add('shown')
    observer.unobserve(item.target)
  }
})
for (const node of document.querySelectorAll('.block, .closing')) observer.observe(node)
openFromHash()
