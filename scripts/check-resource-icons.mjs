import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { resourceCategories } from '../src/data/resource-categories.ts'

const directory = new URL('../public/images/resource-icons/', import.meta.url)
const files = new Set(await readdir(directory))
const references = new Map()
const issues = []
let count = 0
for (const { id } of resourceCategories) {
  const { default: resources } = await import(`../src/data/resource-categories/${id}.ts`)
  for (const { title, iconUrl } of resources) {
    count++
    const file = iconUrl.split('/').pop()
    if (iconUrl !== `/images/resource-icons/${file}` || !files.has(file) || !/^[\w.-]+\.(?:svg|webp|png|avif|jpg|ico)$/.test(file)) {
      issues.push(`${title} 图标不存在或路径错误 ${iconUrl}`)
      continue
    }
    if (!references.has(file))
      references.set(file, [])
    references.get(file).push(title)
  }
}
for (const file of files) {
  if (!references.has(file))
    issues.push(`未引用 ${file}`)
}

const hashes = new Map()
const small = []
let bytes = 0
let vectors = 0
let vectorUses = 0
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage()
  await page.context().setOffline(true)
  for (const [file, titles] of references) {
    const data = await readFile(new URL(file, directory))
    bytes += data.length
    const hash = createHash('sha256').update(data).digest('hex')
    if (hashes.has(hash))
      issues.push(`内容重复 ${file} / ${hashes.get(hash)}`)
    hashes.set(hash, file)
    const ext = file.split('.').pop()
    const mime = { svg: 'svg+xml', ico: 'x-icon', jpg: 'jpeg' }[ext] || ext
    const result = await page.evaluate(async ({ src, svg }) => {
      if (svg !== null) {
        const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement
        if (root.localName !== 'svg' || root.querySelector('parsererror'))
          return 'SVG 格式错误'
        if (root.querySelector('image, script, foreignObject, iframe, feImage') || /@import/i.test(svg))
          return '含嵌图、脚本或外部资源'
        for (const [, target] of svg.matchAll(/url\(([^)]*)\)/gi)) {
          if (!/^['"]?#/.test(target.trim()))
            return '含外部资源'
        }
        for (const el of [
          root,
          ...root.querySelectorAll('*'),
        ]) {
          for (const attr of el.attributes) {
            if (/^on/i.test(attr.name) || (attr.localName === 'href' && !attr.value.startsWith('#')))
              return '含事件或外链'
          }
        }
      }
      const img = new Image()
      img.src = src
      try {
        await img.decode()
        return Math.max(img.naturalWidth, img.naturalHeight)
      }
      catch {
        return '无法解码'
      }
    }, {
      src: `data:image/${mime};base64,${data.toString('base64')}`,
      svg: ext === 'svg'
        ? data.toString()
        : null,
    })
    if (typeof result === 'string') {
      issues.push(`${file} ${result}`)
    }
    else if (ext === 'svg') {
      vectors++
      vectorUses += titles.length
    }
    else if (result < 70) {
      // 35px 卡片在 2 倍屏上的最低像素需求。没有更清晰原图时只提示，不放大。
      small.push(...titles.map(title => `${title} (${result}px)`))
    }
  }
}
finally {
  await browser.close()
}
console.log(`${count} 项，${references.size} 个文件，共 ${bytes} 字节。SVG ${vectors} 个，覆盖 ${vectorUses} 项。`)
if (small.length)
  console.log(`低于 70px 的条目 ${small.length} 项，${small.join('、')}`)
if (issues.length) {
  console.error(issues.join('\n'))
  process.exitCode = 1
}
