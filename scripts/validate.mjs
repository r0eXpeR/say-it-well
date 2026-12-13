// 校验 data/ 下的词条与场景。运行 npm run validate，PR 也会自动执行。
import { readFileSync } from 'node:fs'

const read = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))
const types = ['起哄嘲讽', '玩笑夸赞', '回怼敷衍', '情绪吐槽']
const allowed = ['id', 'term', 'type', 'aliases', 'time', 'revisit', 'source', 'meaning', 'scene', 'say', 'reply']
const filled = value => typeof value === 'string' && value.trim() !== '' && value === value.trim()
const filmLength = 232
const errors = []
const ids = new Set()
const terms = new Set()

const memes = read('memes')
memes.forEach((item, i) => {
  const report = message => errors.push(`memes.json 第 ${i + 1} 条「${item.term ?? '未命名'}」：${message}`)
  for (const key of ['id', 'term', 'type', 'meaning', 'scene', 'say', 'reply']) {
    if (!filled(item[key])) report(`${key} 必须填写，首尾不能有空格`)
  }
  for (const key of Object.keys(item)) if (!allowed.includes(key)) report(`不认识的字段 ${key}`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id)) report('id 只能用小写字母、数字和连字符')
  if (ids.has(item.id)) report(`id ${item.id} 重复`)
  if (terms.has(item.term)) report('梗名重复')
  ids.add(item.id)
  terms.add(item.term)
  if (!types.includes(item.type)) report(`type 只能是 ${types.join('、')}`)
  if (!Array.isArray(item.aliases) || !item.aliases.every(filled)) report('aliases 必须是文字数组，没有别名写 []')
  else if (new Set(item.aliases).size !== item.aliases.length) report('aliases 里有重复写法')
  for (const key of ['time', 'revisit']) {
    if (key in item && !(Number.isInteger(item[key]) && item[key] > 0 && item[key] <= filmLength)) report(`${key} 必须是 1 到 ${filmLength} 的整数秒`)
  }
  if ('revisit' in item && !('time' in item)) report('有 revisit 时必须有 time')
  if (('time' in item) === ('source' in item)) report('短片词条填 time，其他词条填 source，两者选一个')
  if ('source' in item && !(filled(item.source?.title) && URL.canParse(item.source?.url) && item.source.url.startsWith('https://'))) {
    report('source 需要 title 和 https 开头的 url')
  }
})

const lessons = read('lessons')
lessons.forEach((item, i) => {
  if (!filled(item.title) || !filled(item.context) || !Array.isArray(item.steps) || !item.steps.length
    || !item.steps.every(step => filled(step.title) && filled(step.line))) {
    errors.push(`lessons.json 第 ${i + 1} 条：需要 title、context 和至少一个含 title、line 的步骤`)
  }
})

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`校验通过：${memes.length} 条热梗，${lessons.length} 个场景`)
