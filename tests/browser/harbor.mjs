import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright-core'

const build = resolve(process.argv[2] || 'dist')
async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
  const errors = []
  const origin = 'https://forest.test'

  // 本地短静音轨道，只测试播放器状态和歌词时序。
  function wave() {
    const data = Buffer.alloc(44 + 16000 * 6)
    data.write('RIFF')
    data.writeUInt32LE(data.length - 8, 4)
    data.write('WAVEfmt ', 8)
    data.writeUInt32LE(16, 16)
    data.writeUInt16LE(1, 20)
    data.writeUInt16LE(1, 22)
    data.writeUInt32LE(8000, 24)
    data.writeUInt32LE(16000, 28)
    data.writeUInt16LE(2, 32)
    data.writeUInt16LE(16, 34)
    data.write('data', 36)
    data.writeUInt32LE(data.length - 44, 40)
    return data
  }
  async function open(width, height, reduce) {
    const touch = width < 580
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    })
    const requests = []
    page.setDefaultTimeout(4500)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', (m) => {
      if (
        m.type() === 'error'
        && !(m.text().includes('net::ERR_FAILED') && /\/assets\/MusicPlayer-.*\.js$/.test(m.location().url))
      ) {
        errors.push(m.text())
      }
    })
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      const path = decodeURIComponent(url.pathname)
      requests.push(path)
      if (path === '/public/v1/music/tracks') {
        const cdn = 'https://www.huberyyang.site'
        return route.fulfill({
          json: {
            page: 1,
            pageSize: 100,
            total: 15,
            items: Array.from({ length: 15 }, (_, i) => ({
              artist: '乐队',
              title: `海风${i}`,
              url: `${cdn}/audios/${i}.flac`,
              cover: `${cdn}/covers/a.jpg`,
              lyricsUrl: i === 14
                ? undefined
                : `${cdn}/lrcs/${i}.lrc`,
            })),
          },
        })
      }
      if (url.origin === 'https://www.huberyyang.site') {
        const headers = { 'access-control-allow-origin': '*' }
        if (path.endsWith('.lrc')) {
          return route.fulfill({
            headers,
            contentType: 'text/plain; charset=utf-8',
            body: '[00:00.00]起航\n[00:01.00]看见灯塔',
          })
        }
        if (path.endsWith('.flac')) {
          return route.fulfill({
            headers,
            contentType: 'audio/wav',
            body: wave(),
          })
        }
        if (path.endsWith('.jpg')) {
          return route.fulfill({
            headers,
            path: resolve(build, 'icon.svg'),
          })
        }
      }
      if (url.origin !== origin)
        return route.abort()
      const file = resolve(build, `.${path === '/'
        ? '/index.html'
        : path}`)
      if (!file.startsWith(build + sep) || !existsSync(file))
        return route.fulfill({ status: 404, body: '未找到文件' })
      return route.fulfill({ path: file })
    })
    await page.goto(origin)
    await page.waitForSelector('.vista')
    return { page, requests }
  }
  async function voyage(page) {
    const sun = page.locator('[data-toy=sun]')
    const night = () => page.locator('.island').evaluate(el => el.classList.contains('night'))
    const tap = async (name) => {
      const box = await page.locator(`[data-toy=${name}] .tap`).boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      assert.equal(
        await page.evaluate(
          ([x, y]) => document.elementFromPoint(x, y)?.closest('[data-toy]')?.dataset.toy,
          [x, y],
        ),
        name,
      )
      if (page.viewportSize().width < 580)
        await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y)
    }
    const counter = () => page.locator('.bayMenu strong').textContent()
    assert.equal(await page.locator('[data-toy]').count(), 15)
    assert.equal(await night(), false)
    for (const id of [
      'cloud',
      'tower',
      'ship',
      'palm',
      'crab',
    ]) await tap(id)
    await page.waitForSelector('.island.won')
    for (const letter of await page.locator('[data-key]').all()) await letter.press('Enter')
    await page.waitForSelector('.island.song')
    await tap('sun')
    assert.equal(await night(), true)
    await tap('balloon')
    await sun.press('Enter')
    assert.equal(await counter(), '✓')
    await sun.press('Space')
    assert.equal(await counter(), '1/3')
    await tap('bottle')
    await page.locator('#enter').click()
    await tap('deep')
    assert.equal(await counter(), '2/3')
    await tap('shell')
    await tap('deep')
    await page.waitForSelector('.treasure')
    await page.locator('.bayMenu').click()
    await page.locator('.restart').click()
    assert.equal(await counter(), '✓')
    await page.locator('.bayMenu').click()
    await page.locator('.clear').click()
    assert.equal(await counter(), '0/5')
  }
  async function moving() {
    const { page } = await open(1440, 900, false)
    await page.waitForFunction(
      () =>
        document.querySelectorAll('.piece').length === 15
        && [
          ...document.querySelectorAll('.piece'),
        ].every(el => !el.getAnimations().length),
    )
    const sun = page.locator('[data-toy=sun] .tap')
    const turn = async () => {
      const b = await sun.boundingBox()
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    }
    await turn()
    await page.waitForFunction(() => {
      const opacity = Number(getComputedStyle(document.querySelector('.sun')).opacity)
      return opacity < 0.92 && opacity > 0.35
    })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.waitForFunction(
      () => document.querySelector('.vista').viewBox.baseVal.height === (2 * 1600 * 730) / 1280,
    )
    const scene = await page.evaluate(() => ({
      sun: Number(getComputedStyle(document.querySelector('.sun')).opacity),
      sky: getComputedStyle(document.querySelector('#sky stop')).stopColor,
      sea: getComputedStyle(document.querySelector('#sea stop')).stopColor,
      beam: Number(getComputedStyle(document.querySelector('.beam')).opacity),
    }))
    assert(scene.sun > 0 && scene.sun < 1)
    assert.notEqual(scene.sky, 'rgb(18, 28, 75)')
    assert.notEqual(scene.sea, 'rgb(70, 191, 185)')
    assert(scene.beam > 0 && scene.beam < 0.84)
    await turn()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sun')).opacity === '1')
    for (let i = 0; i < 30; i++) await turn()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sun')).opacity === '1')
    assert.equal(await page.locator('.night').count(), 0)
    await page.locator('#enter').click()
    await page.waitForFunction(() => scrollY > 200)
    await page.mouse.wheel(0, -100)
    await page.waitForTimeout(220)
    const mid = await page.evaluate(() => scrollY)
    assert(mid > 0 && mid < 730)
    await page.waitForTimeout(1150)
    assert.equal(await page.evaluate(() => scrollY), mid)
    await page.locator('.brand').click()
    await page.waitForFunction(() => scrollY === 0)
    await turn()
    await page.locator('#enter').click()
    await page.waitForFunction(
      () => scrollY === 730 && getComputedStyle(document.querySelector('.moonface')).opacity === '1',
    )
    await page.evaluate(() => scrollTo(0, 2000))
    await page.waitForSelector('.parked')
    await page.close()
  }
  async function catalog(page, requests) {
    const count = () => page.locator('#cards article').count()
    await page.waitForSelector('#cards article')
    assert.equal(await count(), 46)
    assert(
      !requests.some(s => s.startsWith('/public/') || s.includes('/api/') || s.includes('forest-search') || s.includes('MusicPlayer')),
    )
    const icons = () => new Set(requests.filter(s => s.startsWith('/images/resource-icons/')))
    assert(icons().size < 46)
    await page.locator('#enter').click()
    const top = await page.evaluate(() => scrollY)
    assert.equal(
      await page.evaluate(
        () =>
          document.querySelector('main').getBoundingClientRect().top
          - document.querySelector('header').offsetHeight,
      ),
      0,
    )
    const rail = page.locator('.rail .cat')
    assert.equal(await rail.count(), 16)
    let items = 0
    let urls = 0
    for (const i of [
      0,
      1,
      4,
      5,
      6,
      2,
      3,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
    ]) {
      const tab = rail.nth(i)
      const expected = Number(await tab.locator('small').textContent())
      await tab.click()
      await page.waitForFunction(n => document.querySelectorAll('#cards article').length === n, expected)
      assert.equal(await tab.getAttribute('aria-pressed'), 'true')
      assert(Math.abs((await page.evaluate(() => scrollY)) - top) <= 1)
      items += await count()
      urls += await page.locator('.langs a').count()
    }
    assert.equal(items, 411)
    assert.equal(urls, 471)
    await page.locator('.views button').last().click()
    await page.waitForSelector('#cards.rows')
    await page.locator('.choose').click()
    await page.locator('.allcats .cat').first().click()
    await rail.first().focus()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await rail.last().getAttribute('aria-pressed'), 'true')
    const last = page.locator('article img').last()
    await last.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => {
      const img = [
        ...document.querySelectorAll('article img'),
      ].at(-1)
      return img?.naturalWidth > 0
    })
    assert.equal(await page.evaluate(() => document.body.scrollWidth - innerWidth), 0)
    await page.locator('.brand').click()
  }
  async function panels(page, requests) {
    const menu = page.getByRole('button', { name: '网站导航' })
    const collapsed = await menu.isVisible()
    if (collapsed)
      await menu.click()
    const links = page.getByRole('navigation').getByRole('link')
    assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => [
      a.textContent.trim(),
      a.href,
    ])), [
      ['主页', 'https://react.huberyyang.site/'],
      ['博客', 'https://blog.huberyyang.site/'],
      ['GitHub', 'https://github.com/Hub-yang'],
    ])
    if (collapsed)
      await page.keyboard.press('Escape')
    await page.locator('.search').click()
    const input = page.getByRole('textbox', { name: '关键词' })
    await input.fill('Vue')
    await page.waitForSelector('.hits a')
    assert.match(await page.locator('.hits').textContent(), /Vue/)
    await input.fill('不存在的测试资源a1')
    assert.equal(await page.locator('.hits a').count(), 0)
    await page.evaluate(() => {
      window.open = (url) => {
        window.openedUrl = url
      }
    })
    await page.getByRole('button', { name: '谷歌' }).click()
    await input.fill('前端 & Vue+')
    await input.dispatchEvent('compositionstart')
    await input.press('Enter')
    assert.equal(await page.evaluate(() => window.openedUrl), undefined)
    await input.dispatchEvent('compositionend')
    await input.press('Enter')
    assert.equal(
      await page.evaluate(() => window.openedUrl),
      'https://www.google.com/search?q=%E5%89%8D%E7%AB%AF+%26+Vue%2B',
    )
    await page.keyboard.press('Escape')
    assert(!requests.some(s => s.startsWith('/public/') || s.startsWith('/api/')))
    await page.locator('.sound').click()
    await page.waitForSelector('.playlist button')
    assert.equal(await page.locator('.playlist button').count(), 15)
    await page.locator('.track button').click()
    await page.waitForFunction(() => document.querySelector('.lyric')?.textContent.includes('看见灯塔'))
    await page.getByRole('button', { name: '下一首' }).click()
    assert.equal(await page.locator('.playlist button').nth(1).getAttribute('aria-current'), 'true')
    await page.waitForFunction(() => document.querySelector('.seek input')?.max === '6')
    await page.locator('.seek input').press('PageUp')
    await page.waitForFunction(() => document.querySelector('.seek input').valueAsNumber >= 0.5)
    const last = page.locator('.playlist button').last()
    await last.click()
    await page.waitForSelector('.track.on')
    await page.keyboard.press('Escape')
    await page.locator('.sound').click()
    assert.equal(await last.getAttribute('aria-current'), 'true')
    assert(await page.locator('.playlist').evaluate(el => el.scrollTop > 0))
    assert.equal(await page.locator('.track.on').count(), 1)
    assert.equal(requests.filter(s => s.startsWith('/api/')).length, 0)
    assert.equal(requests.filter(s => s === '/public/v1/music/tracks').length, 1)
    await page.keyboard.press('Escape')
  }
  async function recoverPlayer() {
    const { page } = await open(390, 844, true)
    await page.route('**/assets/MusicPlayer-*.js', route => route.abort())
    await page.locator('.sound').click()
    const retry = page.getByRole('button', { name: '重新加载' })
    await retry.waitFor()
    await page.unroute('**/assets/MusicPlayer-*.js')
    await page.route('**/*.flac', route => route.fulfill({ contentType: 'audio/wav', body: 'bad' }), {
      times: 1,
    })
    await retry.click()
    await page.locator('.retry').click()
    await page.waitForSelector('.track.on')
    // 等待 APlayer 默认的两秒跳曲定时器，确认恢复后不会误切歌。
    await page.waitForTimeout(2300)
    assert.equal(await page.locator('.playlist button').first().getAttribute('aria-current'), 'true')
    await page.close()

    const { page: slow } = await open(390, 844, true)
    const gate = Promise.withResolvers()
    await slow.route(
      '**/*.lrc',
      async (route) => {
        await gate.promise
        await route.fallback()
      },
      { times: 1 },
    )
    const pending = slow.waitForRequest('**/*.lrc')
    await slow.locator('.sound').click()
    const first = await pending
    await slow.getByRole('button', { name: '下一首' }).click()
    gate.resolve()
    await first.response()
    await slow.getByRole('button', { name: '上一首' }).click()
    await slow.waitForFunction(() => document.querySelector('.lyric')?.textContent.includes('看见灯塔'))
    await slow.close()
  }
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const { page, requests } = await open(width, height, true)
      await voyage(page)
      await catalog(page, requests)
      console.log(width, '目录、布局与图标通过')
      await panels(page, requests)
      console.log(width, '导航、搜索与播放器通过')
      await page.close()
    }
    await recoverPlayer()
    console.log('播放器分包失败、音频重试、延迟歌词恢复通过')
    await moving()
    console.log('反向切换、连续 30 次点按、滚动打断、边切换边下潜和离屏暂停通过')
    assert.deepEqual(errors, [])
  }
  finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
