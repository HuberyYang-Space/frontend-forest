import process from 'node:process'
import { setTimeout as delay } from 'node:timers/promises'
import { styleText } from 'node:util'
import { resourceCategories } from '../src/data/resource-categories.ts'

const start = performance.now()
const links = new Map()
let resources = 0
for (const { id, label } of resourceCategories) {
  const { default: items } = await import(`../src/data/resource-categories/${id}.ts`)
  resources += items.length
  for (const { title, url } of items) {
    for (const [lang, href] of Object.entries(url)) {
      const [address] = href.split('#')
      if (!links.has(address))
        links.set(address, { address, refs: [] })
      const language = lang === 'zh'
        ? '中文'
        : 'EN'
      links.get(address).refs.push(`${label} · ${title} · ${language}  ${href}`)
    }
  }
}

async function check(address) {
  for (const retry of [false, true]) {
    if (retry)
      await delay(500)
    const signal = AbortSignal.timeout(10_000)
    try {
      const response = await fetch(address, { signal })
      await response.body?.cancel()
      if (response.ok)
        return
      const { status } = response
      if (retry || (status < 500 && status !== 408))
        return { failed: status === 404 || status === 410 || status >= 500, reason: `HTTP ${status}` }
    }
    catch (error) {
      if (!retry)
        continue
      const code = error.cause?.code
      const reason = error.name === 'TimeoutError'
        ? '请求超时'
        : code || error.cause?.message || error.message
      return { failed: code === 'ENOTFOUND', reason }
    }
  }
}

// 每个域名串行检查，优先启动链接最多的域名。
const groups = Map.groupBy(links.values(), link => URL.parse(link.address)?.hostname)
const queue = Array.from(groups.values()).sort((a, b) => b.length - a.length).values()
let done = 0
async function worker() {
  for (const group of queue) {
    for (const link of group) {
      link.issue = await check(link.address)
      done++
      if (process.stdout.isTTY) {
        const percent = Math.floor(done * 100 / links.size)
        const bar = '█'.repeat(Math.floor(percent / 5)).padEnd(20, '░')
        process.stdout.write(`\r${styleText('cyan', bar)}  ${done}/${links.size}  ${percent}%`)
      }
    }
  }
}

console.log(styleText('bold', `前端森林 · 链接巡检  ${resourceCategories.length} 类 · ${resources} 项 · ${links.size} 个地址`))
await Promise.all(Array.from({ length: 12 }, worker))
if (process.stdout.isTTY)
  process.stdout.write('\r\x1B[2K')

const issues = Array.from(links.values()).filter(link => link.issue)
const failed = issues.filter(link => link.issue.failed)
const review = issues.filter(link => !link.issue.failed)
const elapsed = ((performance.now() - start) / 1000).toFixed(1)
const result = issues.length
  ? `✓ 正常 ${done - issues.length}`
  : '✓ 全部资源链接访问正常'
console.log(styleText('green', result), `· ${elapsed}s`)
for (const [list, color, title] of [
  [failed, 'red', '✗ 异常'],
  [review, 'yellow', '⚠ 待核验'],
]) {
  if (list.length)
    console.log(styleText(color, `\n${title} ${list.length}`))
  for (const { issue, refs } of list)
    console.log(styleText(color, issue.reason), refs.join('\n  '))
}
process.exitCode = failed.length ? 1 : 0
