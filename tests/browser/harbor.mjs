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
  async function open(width, height, reduce, deviceScaleFactor = 1) {
    const touch = width < 580
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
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
        && !(m.text().includes('net::ERR_FAILED') && /\/assets\/(?:MusicPlayer|_forest-search)-.*\.js$/.test(m.location().url))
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
      const file = resolve(build, `.${route.request().resourceType() === 'document'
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
  function waitForBoatSettled(page) {
    return page.waitForFunction(() => !document.querySelector('#move').getAnimations().length)
  }
  async function resizeScene(page, width, height) {
    await page.setViewportSize({ width, height })
    // 等待场景按新视口重建，避免量到旧的 SVG。非整数宽度允许浮点误差。
    await page.waitForFunction((expected) => {
      const actual = document.querySelector('.vista').viewBox.baseVal.width
      return Number.isInteger(expected)
        ? actual === expected
        : Math.abs(actual - expected) < 0.1
    }, width * 900 / height)
  }
  async function entrance() {
    const { page, requests } = await open(1512, 781, false)
    const boat = page.locator('#move')
    const active = () => boat.evaluate(el => el.getAnimations().length)
    assert.equal(await active(), 1, '根路径应播放入场')
    await page.goto(`${origin}/#/`)
    const routeReady = Promise.withResolvers()
    await page.route('**/assets/pages-*.js', async (route) => {
      await routeReady.promise
      await route.fallback()
    }, { times: 1 })
    await page.reload({ waitUntil: 'domcontentloaded' })
    const sky = await page.locator('#app > div:empty').evaluate(el => getComputedStyle(el, '::before').backgroundImage)
    routeReady.resolve()
    assert.match(sky, /linear-gradient/, '等待首页分包时仍应显示海湾底色')
    await page.waitForSelector('#move')
    assert.equal(await active(), 1, '带 #/ 的链接也应播放入场')
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#sign b')).opacity) > 0.2)
    const position = () => boat.evaluate(el => el.getScreenCTM().e)
    const x = await position()
    assert(x < 600, '小船应从左侧驶入')
    await page.mouse.move(x, 660)
    await page.mouse.down()
    const before = await position()
    assert.equal(await active(), 0)
    assert(Math.abs(before - x) < 35, '拖动接管时船不能跳到终点')
    await page.mouse.move(x + 60, 660, { steps: 5 })
    await page.mouse.up()
    await page.waitForFunction(() => !document.querySelector('#enter').getAnimations().length)
    assert(Math.abs(await position() - before - 60) < 2)
    await page.reload()
    await page.waitForSelector('#move')
    const rates = await boat.evaluate((el) => {
      const [animation] = el.getAnimations()
      const update = animation.updatePlaybackRate.bind(animation)
      const calls = []
      animation.updatePlaybackRate = (rate) => {
        calls.push(rate)
        update(rate)
      }
      for (let i = 0; i < 3; i++)
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 5 }))
      return calls
    })
    assert.deepEqual(rates, [2.2], '连续滚轮输入只需加速一次入场')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await waitForBoatSettled(page)
    assert.equal(await page.locator('#sign b').first().evaluate(el => getComputedStyle(el).opacity), '1')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await resizeScene(page, 1440, 900)
    assert.equal(await active(), 0)
    await checkHomePreload(page, requests)
    await page.close()
  }

  async function checkHomePreload(page, requests) {
    // 阻止入口脚本执行，排除路由自身插入的动态链接。
    const unblock = Promise.withResolvers()
    await page.route('**/assets/index-*.css', async (route) => {
      await unblock.promise
      await route.fallback()
    }, { times: 1 })
    await page.route('**/assets/index-*.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }), { times: 1 })
    requests.length = 0
    const reload = page.reload()
    try {
      await page.waitForRequest('**/assets/pages-*.js', { timeout: 2500 })
    }
    finally {
      unblock.resolve()
      await reload
    }
    assert.equal(await page.locator('.vista').count(), 0)
    const early = await page.locator('link[rel="modulepreload"], link[rel="preload"]').evaluateAll(links => links.map(link => new URL(link.href).pathname))
    for (const name of ['pages', 'HarborShell']) {
      for (const ext of ['css', 'js']) {
        const asset = early.find(path => path.startsWith(`/assets/${name}-`) && path.endsWith(`.${ext}`))
        assert(asset, `首页应提前请求${name} 的 ${ext}`)
        assert.equal(requests.filter(path => path === asset).length, 1)
      }
    }
  }

  async function waterline() {
    const { page } = await open(1512, 781, true)
    await page.locator('#enter').click()
    const line = await page.locator('.intro').evaluate(el => Math.round(el.getBoundingClientRect().bottom))
    // 在分类框左侧取样，避免漏掉被白色控件遮住的海水断层。
    const strip = await page.screenshot({
      clip: {
        x: 5,
        y: line - 8,
        width: 12,
        height: 32,
      },
    })
    const red = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.drawImage(img, 0, 0)
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data
      return Array.from({ length: img.height }, (_, y) => {
        let sum = 0
        for (let x = 0; x < img.width; x++)sum += pixels[(y * img.width + x) * 4]
        return sum / img.width
      })
    }, `data:image/png;base64,${strip.toString('base64')}`)
    assert(Math.max(...red) < 100, '海水在分类栏处跳回浅色底板')
    await page.close()
  }

  async function seabed() {
    for (const [width, height] of [
      [1512, 781],
      [390, 844],
      [320, 640],
    ]) {
      const { page } = await open(width, height, true)
      const bed = page.locator('.reef .shelf')
      await bed.waitFor({ state: 'attached' })
      assert.equal(await bed.count(), 1, '海床应独立于资源卡片')
      await page.locator('#enter').click()
      for (const short of [false, true]) {
        if (short) {
          await page.locator('.rail .cat').filter({ hasText: '工具库' }).click()
          await page.waitForFunction(() => document.querySelectorAll('#cards article').length === 2)
          await page.locator('.views button').last().click()
        }
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
        const box = await bed.boundingBox()
        assert(Math.abs(box.y + box.height - height) < 2)
        const star = await bed.locator('use[href="#t-star"]').boundingBox()
        assert(star.x > width * 0.30 && star.x < width * 0.55 && star.y > box.y)
        const last = await page.locator('#cards article').last().boundingBox()
        assert(last.y + last.height < star.y)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
        assert.equal(await page.locator('.reef').evaluate(el => el.getAnimations({ subtree: true }).length), 0)
      }
      await page.locator('.return').click()
      assert.equal(await page.evaluate(() => scrollY), 0)
      await page.close()
    }
  }

  async function shoreline() {
    for (const [scale, nextScale] of [
      [1, 2],
      [2, 1],
    ]) {
      const { page } = await open(1512, 816, false, scale)
      await page.waitForSelector('.reef')
      await page.evaluate(() => scrollTo(0, innerHeight))
      await page.waitForFunction(() => document.querySelectorAll('.shore.in-view, .shoal.in-view').length === 3)
      const motions = await page.locator('.reef').evaluate(el =>
        el.getAnimations({ subtree: true })
          .filter(a => a.playState === 'running' && a.effect.target.closest('.shore, .shoal'))
          .map(a => [a.effect.target.nodeName, a.effect.getTiming().delay]),
      )
      assert.equal(motions.length, 7, '鱼群、两组气泡和四簇海草只运行一套动画')
      assert.equal(motions.filter(([tag]) => tag === 'svg').length, scale === 2
        ? 7
        : 0)
      assert.equal(motions.filter(([, delay]) => delay === -1000).length, 1, '左右气泡错开一秒')
      const clock = () => page.locator('.shoal').evaluate(el => el.getAnimations({ subtree: true })[0].currentTime)
      await page.waitForFunction(() => document.querySelector('.shoal').getAnimations({ subtree: true })[0].currentTime > 350)
      const before = await clock()
      const session = await page.context().newCDPSession(page)
      await session.send('Emulation.setDeviceMetricsOverride', {
        width: 1511,
        height: 816,
        deviceScaleFactor: nextScale,
        mobile: false,
      })
      await page.waitForFunction(outer => !!document.querySelector('.shoal svg').getAnimations().length === outer, nextScale === 2)
      assert(await clock() >= before - 20, '跨屏切换不应重置鱼群动画')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForFunction(() => !document.querySelector('.reef').getAnimations({ subtree: true }).length)
      await page.close()
    }
  }

  async function interruptions() {
    const { page } = await open(1512, 781, false)
    await page.waitForSelector('.reef')
    await page.locator('[data-key="2"]').press('Enter')
    await page.waitForSelector('#sign .trick', { state: 'attached' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await waitForBoatSettled(page)
    const effects = await page.locator('#sign').evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.constructor.name === 'Animation').length)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload()
    await page.waitForSelector('.reef')
    const ship = page.locator('#move')
    const x = await ship.evaluate(el => el.getScreenCTM().e)
    await page.mouse.move(x, 660)
    await page.mouse.down()
    await page.mouse.move(x + 80, 660, { steps: 5 })
    await page.mouse.move(x, 660, { steps: 5 })
    await page.mouse.up()
    const sail = await ship.evaluate(el => el.getAnimations().length)
    const atSea = () => page.locator('.reef').evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.animationName && a.playState === 'running').length)
    assert.deepEqual({ effects, sail, offscreen: await atSea() }, { effects: 0, sail: 0, offscreen: 0 })
    await page.locator('#yacht').press('Enter')
    assert.equal(await ship.evaluate(el => el.getAnimations().length), 1)
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await page.waitForFunction(() => document.querySelector('.shelf .swim').getAnimations().some(a => a.playState === 'running'))
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForFunction(() => !document.querySelector('.reef').getAnimations({ subtree: true }).some(a => a.animationName && a.playState === 'running'))
    await page.close()
  }

  async function landing() {
    for (const [width, height, center, button] of [
      [1512, 781, 606, 172],
      [1440, 900, 576, 164],
      [390, 844, 171, 125],
    ]) {
      const { page } = await open(width, height, true)
      const ship = page.locator('#yacht')
      const x = async () => ship.evaluate((el) => {
        const box = el.getBoundingClientRect()
        return box.left + box.width / 2
      })
      assert(Math.abs(await x() - center) <= 2, `船位偏移 ${width}`)
      assert.equal((await page.locator('#enter').textContent()).trim(), '开始')
      assert(Math.abs((await page.locator('#enter').boundingBox()).width - button) <= 2)
      for (const edge of [width - 1, 1]) {
        const box = await ship.boundingBox()
        const y = box.y + box.height * 0.8
        await page.mouse.move(await x(), y)
        await page.mouse.down()
        await page.mouse.move(edge, y, { steps: 4 })
        await page.mouse.up()
        const end = await x()
        assert(edge === 1
          ? end < center
          : end > center)
        const bounds = await ship.boundingBox()
        assert(bounds.x >= 0 && bounds.x + bounds.width <= width)
      }
      await page.close()
    }
  }
  async function voyage(page) {
    assert.equal(await page.locator('#orb').count(), 1)
    assert.equal(await page.locator('.bayMenu, #logbook').count(), 0)
    const orb = page.locator('#orb')
    const start = await page.locator('#eyelids').getAttribute('d')
    await orb.press('Enter')
    assert.notEqual(await orb.evaluate(el => getComputedStyle(el).outlineStyle), 'none')
    assert.equal(await page.locator('.island.night').count(), 1)
    assert.notEqual(await page.locator('#eyelids').getAttribute('d'), start)
    await orb.press('Space')
    assert.equal(await page.locator('#eyelids').getAttribute('d'), start)
  }
  async function rainbow() {
    const { page } = await open(1512, 781, true)
    for (const [width, height] of [
      [1512, 781],
      [1440, 900],
      [1024, 768],
      [2560, 1080],
      [390, 844],
    ]) {
      await resizeScene(page, width, height)
      await page.locator('#raincloud').click()
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#arc')).opacity) > 0.6)
      const arc = await page.locator('#arc').evaluate(el => el.getBoundingClientRect().toJSON())
      assert(Math.abs(arc.height / arc.width - 141.5 / 360) < 0.002, '保持彩虹弧度')
      assert(arc.x >= 3 && arc.x + arc.width < width, '彩虹两端不裁切')
      if (width === 2560) {
        assert(arc.height < height * 0.27, '宽屏限制拱高')
      }
      else {
        const share = width < height
          ? 0.5
          : 1 / 3
        assert(Math.abs(arc.width / width - share) < 0.01, `彩虹宽度 ${width} / ${arc.width}`)
      }
    }
    await page.close()
  }
  async function playScene() {
    const { page } = await open(1440, 900, false)
    const hasMotion = selector => page.locator(selector).evaluate(el => el.getAnimations().some(a => a.constructor.name === 'Animation'))
    for (const [i, id] of ['#hull', '#flight', '#grove', '#birds'].entries()) {
      const b = page.locator('[data-key]').nth(i)
      await b.press(i % 2
        ? 'Space'
        : 'Enter')
      assert(await hasMotion(id), id)
      assert(await b.locator('.trick').count())
    }
    await page.mouse.move(780, 400)
    await page.waitForFunction(() => document.querySelector('#gaze').hasAttribute('transform'))
    await page.locator('#raincloud').press('Enter')
    assert(await hasMotion('#arc'))
    await page.locator('#signal').press('Space')
    assert(await hasMotion('#surprise'))
    await page.locator('#orb').press('Enter')
    await page.locator('#raincloud').press('Space')
    assert(await page.locator('#meteors').evaluate(el => el.getAnimations({ subtree: true }).length > 0))
    await page.reload()
    await page.waitForSelector('#balloon')
    const point = async (s) => {
      const box = await page.locator(s).boundingBox()
      return [box.x + box.width / 2, box.y + box.height / 2]
    }
    await page.mouse.move(...await point('#charge .dim'))
    await page.mouse.down()
    await page.waitForSelector('#balloon.filling')
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await page.mouse.up()
    assert.equal(await page.locator('#balloon.filling').count(), 0)
    for (const [target, effect] of [
      ['#charge .dim', '#flight'],
      ['#hull', '#hull'],
    ]) {
      await page.mouse.move(...await point(target))
      await page.mouse.down()
      await page.mouse.wheel(0, 100)
      await page.waitForFunction(() => scrollY > 10)
      await page.mouse.up()
      assert(!await hasMotion(effect))
      await page.evaluate(() => scrollTo(0, 0))
      await page.waitForFunction(() => scrollY === 0)
    }
    await page.locator('#balloon').press('Enter')
    assert(await hasMotion('#flight'))
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    assert(!await hasMotion('#flight'))
    const [x, y] = await point('#hull')
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 90, y, { steps: 4 })
    await page.mouse.up()
    assert.match(await page.locator('#move').getAttribute('transform'), /translate/)
    await page.mouse.click(920, 750)
    await page.waitForSelector('#jump')
    await page.mouse.move(0, 0)
    await page.locator('#enter').click()
    await page.waitForFunction(() => Math.abs(document.querySelector('main').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 1)
    for (const mode of ['tiles', 'rows']) {
      if (mode === 'rows')
        await page.locator('.views button').last().click()
      const cards = page.locator(`#cards.${mode} article`)
      for (const [i, id] of ['bud', 'fish', 'sparkle'].entries()) {
        await cards.nth(i).hover()
        assert.equal(await cards.nth(i).locator('#visiting use').getAttribute('href'), `#${id}`)
        assert.equal(await page.locator('#visiting').count(), 1)
      }
      await page.mouse.move(1, 1)
      assert.equal(await page.locator('#visiting').count(), 0)
      await page.locator('.views button').last().focus()
      await page.keyboard.press('Tab')
      await page.waitForSelector('#visiting')
      await page.locator('.all').focus()
      assert.equal(await page.locator('#visiting').count(), 0)
    }

    await page.close()
  }
  async function manualScroll() {
    const { page } = await open(1512, 816, false, 2)
    // 在入场期间直接滚动，不能借用「开始」的自动下潜路径。
    const firstWheel = await page.evaluateHandle(() => {
      const sample = { entering: false }
      window.addEventListener('wheel', () => {
        sample.entering = document.querySelector('#move').getAnimations().length > 0
      }, { once: true, passive: true })
      return sample
    })
    await page.mouse.wheel(0, 340)
    await page.waitForFunction(() => scrollY >= 330)
    assert((await firstWheel.jsonValue()).entering, '首次滚轮必须命中入场动画')
    await waitForBoatSettled(page)
    const sampleWave = () => page.evaluate(() => {
      const layer = document.querySelector('#scene [data-y="-190"]')
      const matrix = layer.ownerSVGElement.getScreenCTM().inverse().multiply(layer.getScreenCTM())
      const progress = scrollY / document.querySelector('#hero').offsetHeight
      return { progress, shift: matrix.f }
    })
    const { progress, shift } = await sampleWave()
    assert(progress > 0 && progress < 1)
    assert(Math.abs(shift + 190 * progress + 46 * Math.sin(Math.PI * progress)) < 0.15, '手动滚动应保持近景波浪的视差轨迹')
    await page.mouse.wheel(0, 1160)
    await page.waitForSelector('#scene.off')
    await page.mouse.wheel(0, -1600)
    await page.waitForFunction(() => scrollY === 0 && !document.querySelector('#scene.off'))
    assert(Math.abs((await sampleWave()).shift) < 0.15, '滚回顶部时近景应归位')
    await checkWaveCoverage(page)
    await page.close()
  }
  async function checkWaveCoverage(page) {
    const maxLeftShift = 139 + 42
    const wavelength = 524
    for (const [width, height] of [
      [1512, 816],
      [390, 844],
      [2880, 600],
    ]) {
      await resizeScene(page, width, height)
      const margins = await page.locator('.swell path').evaluateAll(paths => paths.map((wave) => {
        const box = wave.getBBox()
        return box.x + box.width - wave.ownerSVGElement.viewBox.baseVal.width
      }))
      assert(margins.length && margins.every(m => m >= maxLeftShift && m < maxLeftShift + wavelength), `浪面需覆盖最大左移且多余部分应小于一个波长，视口宽度 ${width}`)
    }
  }
  async function headerFade() {
    const { page } = await open(980, 550, false)
    await waitForBoatSettled(page)
    const header = page.locator('header')
    const color = () => header.evaluate(el => getComputedStyle(el).backgroundColor)
    const solid = await color()
    await page.setViewportSize({ width: 980, height: 615 })
    const fade = await header.evaluate(el => el.getAnimations().find(a => a.transitionProperty === 'background-color')?.effect.getTiming().duration)
    assert.equal(fade, 450, '离开矮横屏时页头底色仍应淡出')
    await page.waitForFunction(() => !document.querySelector('header').getAnimations().length)
    assert.notEqual(await color(), solid)
    await page.setViewportSize({ width: 980, height: 550 })
    await page.waitForFunction(() => !document.querySelector('header').getAnimations().length)
    assert.equal(await color(), solid)
    await page.close()
  }
  async function diveAlignment() {
    const { page } = await open(1512, 781, false)
    // Chrome 默认也能到达目标，单看落点无法检出 Safari 的视差锚定回退。
    assert.equal(await page.locator('#scene').evaluate(el => getComputedStyle(el).overflowAnchor), 'none')
    assert.equal(await page.locator('#sign').evaluate(el => getComputedStyle(el).overflowAnchor), 'none', '回顶时视差标题不参与滚动锚定')
    const gap = () => page.evaluate(() => document.querySelector('main').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom)
    await page.locator('#enter').click()
    await page.waitForTimeout(1500)
    const early = await gap()
    await page.waitForTimeout(300)
    assert(Math.abs(await gap()) <= 1, '下潜停稳时对齐页头')
    await page.setViewportSize({ width: 1512, height: 810 })
    await page.waitForTimeout(200)
    const resized = await gap()
    assert(Math.abs(early) <= 1 && Math.abs(resized) <= 1, `下潜 1.5s 后偏差 ${early}px，调整高度后偏差 ${resized}px`)
    await page.evaluate(() => scrollBy(0, 127))
    await page.waitForFunction(() => scrollY > 840)
    await page.setViewportSize({ width: 1512, height: 824 })
    await page.waitForTimeout(200)
    assert(await gap() < -100, '离开落点后调整高度不拉回')
    await page.close()
  }
  async function moving() {
    const { page } = await open(1440, 900, false)
    const running = selector => page.locator(selector).first().evaluate(el => el.getAnimations().some(a => a.playState === 'running'))
    const star = '#scene .lit .glint'
    const bubble = '#scene .ups'
    assert.deepEqual(await Promise.all([
      running(star),
      running(bubble),
    ]), [false, false], '白昼首屏不运行隐藏的星光和水下气泡')
    const sun = page.locator('#orb')
    const turn = async () => {
      const b = await sun.boundingBox()
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    }
    const lit = '#disc .lit'
    const sky = () => page.locator('#sky stop').first().evaluate(el => getComputedStyle(el).stopColor)
    const day = await sky()
    await turn()
    await page.waitForFunction((sel) => {
      const alpha = Number(getComputedStyle(document.querySelector(sel)).opacity)
      return alpha > 0.18 && alpha < 0.65
    }, lit)
    assert(await running(star), '入夜过程中星光恢复')
    const fills = await page.locator('#scene').evaluate(el =>
      el.getAnimations({ subtree: true }).filter(a => a.transitionProperty === 'fill').length,
    )
    assert(fills > 0 && fills < 250, `同色松林和水面反光应分组渐变，实际 ${fills} 个填色过渡`)
    await resizeScene(page, 1280, 780)
    const light = await page.locator(lit).first().evaluate(el => Number(getComputedStyle(el).opacity))
    assert(light > 0 && light < 1)
    assert.notEqual(await sky(), day)
    await turn()
    await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).opacity === '0', lit)
    // 回程的 CSS 过渡会缩短，重排后亮度必须继续降低。
    await turn()
    await page.waitForFunction(sel => Number(getComputedStyle(document.querySelector(sel)).opacity) > 0.45, lit)
    await turn()
    await page.waitForTimeout(190)
    const before = await page.locator(lit).first().evaluate(el => Number(getComputedStyle(el).opacity))
    assert(before > 0)
    assert(await running(star), '回昼渐隐期间星光应继续闪烁')
    await resizeScene(page, 1440, 900)
    await page.waitForFunction(() => {
      const opacity = Number(getComputedStyle(document.querySelector('#stars')).opacity)
      return opacity > 0 && opacity < 1 && document.querySelector('#stars .glint').getAnimations().some(a => a.playState === 'running')
    }, null, { timeout: 1200 })
    assert(await page.locator(lit).first().evaluate(el => Number(getComputedStyle(el).opacity)) <= before + 0.001)
    await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).opacity === '0', lit)
    for (let i = 0; i < 30; i++) await turn()
    await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).opacity === '0', lit)
    assert.equal(await page.locator('.island.night').count(), 0)
    await page.waitForFunction(s => document.querySelector(s).getAnimations().every(a => a.playState !== 'running'), star)
    await page.locator('#enter').click()
    await page.waitForFunction(() => scrollY > 200)
    assert(await running(bubble), '气泡进入可见范围时已恢复')
    await page.mouse.wheel(0, -100)
    await page.waitForTimeout(220)
    const mid = await page.evaluate(() => scrollY)
    assert(mid > 0 && mid < 800)
    await page.waitForTimeout(1150)
    assert.equal(await page.evaluate(() => scrollY), mid)
    await page.locator('.brand').click()
    await page.waitForFunction(() => scrollY === 0)
    await turn()
    await page.locator('#enter').click()
    await page.waitForFunction(
      () => Math.abs(document.querySelector('main').getBoundingClientRect().top - document.querySelector('header').offsetHeight) <= 1 && getComputedStyle(document.querySelector('#disc .lit')).opacity === '1',
    )
    await page.locator('#raincloud').press('Enter')
    const actions = () => page.locator('#scene').evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.constructor.name === 'Animation').length)
    assert(await actions() > 0)
    await page.evaluate(() => scrollTo(0, 2000))
    await page.waitForSelector('#scene.off')
    assert.equal(await actions(), 0)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForSelector('#scene:not(.off)')
    await page.waitForFunction(() => document.querySelector('#envelope').getAnimations().some(a => a.playState === 'running'))
    await page.close()
  }
  async function navigationStates() {
    const { page, requests } = await open(1440, 900, false)
    for (const url of ['/missing/nested', '/#/missing', '/404']) {
      requests.length = 0
      await page.goto(origin + url)
      assert(!requests.some(path => path.startsWith('/assets/pages-')), '异常页不应下载首页分包')
      await page.getByText('哎呀，页面走丢了').waitFor()
      assert.equal(page.url(), `${origin}/404`)
      assert.equal(await page.locator('.night,#cards,#errorText p').count(), 0)
    }
    await page.locator('.brand').click()
    await page.waitForSelector('#enter')
    await page.goto(`${origin}/#/500`)
    await page.waitForSelector('.night .digits .cog')
    assert.equal(page.url(), `${origin}/500`)
    await page.getByText('灯塔信号中断了').waitFor()
    await page.locator('#orb').click()
    await page.waitForSelector('.island:not(.night)')
    await page.setViewportSize({ width: 844, height: 390 })
    await page.locator('.search').click()
    await page.waitForSelector('dialog[open] input:focus')
    await page.keyboard.press('Escape')
    await page.getByText('重新尝试').click()
    await page.waitForSelector('#enter')
    assert.equal(page.url(), `${origin}/`)
    await page.close()
  }
  async function remount() {
    const { page } = await open(390, 844, false)
    await page.locator('#orb').tap()
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForSelector('.night #scene')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => {
      history.pushState({}, '', '/missing')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await page.getByText('哎呀，页面走丢了').waitFor()
    assert.equal(page.url(), `${origin}/404`)
    assert.equal(await page.locator('#errorText p, #cards').count(), 0)
    await page.getByRole('button', { name: '返回首页', exact: true }).click()
    await page.waitForSelector('#enter')
    await page.waitForSelector('#orb')
    await page.keyboard.press('/')
    await page.waitForSelector('dialog[open] input:focus')
    await page.keyboard.press('Escape')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('#enter').tap()
    await page.waitForFunction(() => Math.abs(document.querySelector('main').getBoundingClientRect().top - document.querySelector('header').offsetHeight) <= 1)
    assert.equal(await page.locator('#scene').count(), 1)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const first = page.locator('article .go').first()
    await first.evaluate(el => el.addEventListener('click', event => event.preventDefault(), { once: true }))
    await first.tap()
    assert.equal(await page.locator('#visiting').count(), 0)
    await page.keyboard.press('Tab')
    await page.waitForSelector('#visiting')
    await page.close()
  }
  async function catalogStates(width, height) {
    const { page } = await open(width, height, true)
    await page.locator('#enter').click()
    await page.route('**/assets/components-*.js', route => route.fulfill({ contentType: 'text/javascript', body: 'export default []' }))
    await page.locator('.paging button').last().click()
    await page.getByText('分类为空', { exact: true }).waitFor()
    await page.getByText('换个分类，继续探索吧。').waitFor()
    await page.locator('#cards button').click()
    await page.route('**/images/resource-icons/**', route => route.fulfill({ contentType: 'image/png', body: 'invalid' }))
    await page.locator('.allcats button').nth(2).click()
    await page.waitForSelector('.logo .fallback')
    const gate = Promise.withResolvers()
    await page.route('**/assets/_forest-search-*.js', async (route) => {
      await gate.promise
      await route.abort()
    }, { times: 1 })
    await page.keyboard.press('/')
    await page.getByText('正在加载搜索索引…').waitFor()
    const input = page.locator('#query input')
    await input.fill('珊瑚岛')
    gate.resolve()
    await page.getByText('搜索索引加载失败').waitFor()
    assert.equal(await page.locator('.hits .settle > div').count(), 0)
    await page.locator('.providers button').nth(1).click()
    await page.locator('.providers button').first().click()
    await page.locator('.hits button').press('Enter')
    await page.getByText('暂无相关资源').waitFor()
    assert.equal(await page.locator('#query input:focus').count(), 1, '重试后能继续输入')
    assert(await page.locator('.hits .vignette g[transform]').evaluateAll(nodes => nodes.length > 0 && nodes.every(n => getComputedStyle(n).transform !== 'none')), '减弱动画仍保留插画定位')
    await page.getByText('换个关键词或使用搜索引擎').waitFor()
    await page.getByText('清空关键词').click()
    await page.waitForSelector('#query input:focus')
    assert.equal(await input.inputValue(), '')
    await page.waitForSelector('.hits a')
    await page.close()
  }
  async function slowCategory(width, height, reduce) {
    const { page } = await open(width, height, reduce)
    const gate = Promise.withResolvers()
    await page.route('**/assets/components-*.js', async (route) => {
      await gate.promise
      await route.fallback()
    })
    await page.evaluate(() => scrollTo(0, document.querySelector('#hero').offsetHeight - document.querySelector('header').offsetHeight))
    await page.locator('.paging button').last().click()
    await page.waitForSelector('.skeleton')
    assert.equal(await page.locator('#cards a').count(), 0)
    const visible = await page.locator('.skeleton').first().evaluate(el => Number(getComputedStyle(el).opacity))
    assert(visible > 0, '分类切换首帧应有可见占位')
    await page.getByText('正在加载资源…').waitFor()
    assert.equal(await page.locator('.trio svg').count(), 3)
    const box = await page.locator('.haul').boundingBox()
    assert(Math.abs(box.x + box.width / 2 - width / 2) < 2, '加载反馈应水平居中')
    await page.locator('.views button').last().click()
    await page.waitForSelector('.rows .skeleton')
    gate.resolve()
    await page.waitForSelector('.content[aria-busy="false"] article')
    await page.close()
  }
  async function checkResourceLinks(page) {
    const card = page.locator('#cards article').first()
    const correct = await card.locator('.logo, h3, p, .langs a, .go').evaluateAll(targets =>
      targets.every((target) => {
        const { x, y, width, height } = target.getBoundingClientRect()
        const hit = document.elementFromPoint(x + width / 2, y + height / 2)
        const link = target.matches('a')
        return hit.closest('a') === (link ? target : null)
          && getComputedStyle(hit).cursor === (link ? 'pointer' : 'default')
      }),
    )
    assert(correct, '条目仅语言和跳转按钮可点击并显示手形指针')
  }
  async function catalog(page, requests) {
    const count = () => page.locator('#cards article').count()
    await page.waitForSelector('#cards article')
    assert.equal(await count(), 46)
    assert(
      !requests.some(s => s.startsWith('/public/') || s.includes('/api/') || s.includes('forest-search') || s.includes('/images/search-icons/') || s.includes('MusicPlayer')),
    )
    const unique = await page.locator('#cards article img').evaluateAll(images => new Set(images.map(img => img.src)).size)
    const requested = new Set(requests.filter(s => s.startsWith('/images/resource-icons/')))
    assert(requested.size < unique, '屏外卡片的图标应按需加载')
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
    const gaps = await page.evaluate(() => {
      const stats = document.querySelector('.totals').getBoundingClientRect()
      return [
        stats.top - document.querySelector('header').getBoundingClientRect().bottom,
        document.querySelector('.layout aside').getBoundingClientRect().top - stats.bottom,
      ]
    })
    assert.deepEqual(gaps, [40, 40])
    await checkResourceLinks(page)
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
      assert(await page.locator('#cards article').evaluateAll(cards =>
        cards.every(card => card.querySelector('a.go')?.href === card.querySelector('.langs a').href),
      ), '箭头优先打开中文站点，缺少中文时打开英文站点')
    }
    assert.equal(items, 411)
    assert.equal(urls, 471)
    const arrows = page.locator('.paging button')
    const checkEnd = async (side) => {
      const end = side === 0
        ? 'first'
        : 'last'
      const b = arrows.nth(side)
      const tab = side === 0
        ? rail.first()
        : rail.last()
      await page.waitForSelector('article')
      assert.equal(await b.getAttribute('aria-disabled'), 'true')
      const snapshot = await page.locator('article').first().elementHandle()
      const before = requests.filter(s => s.endsWith('.js')).length
      for (let i = 0; i < 5; i++) {
        const box = await b.boundingBox()
        const tap = page.viewportSize().width < 580
          ? page.touchscreen.tap.bind(page.touchscreen)
          : page.mouse.click.bind(page.mouse)
        await tap(box.x + box.width / 2, box.y + box.height / 2)
      }
      await tab.press(side === 0
        ? 'ArrowLeft'
        : 'ArrowRight')
      assert.equal(await tab.getAttribute('aria-pressed'), 'true')
      assert.equal(await page.locator('aside').getAttribute('data-stop'), end)
      assert.equal(await page.locator('.shore-tip').count(), 0)
      assert(await snapshot.evaluate(el => el.isConnected))
      assert.equal(requests.filter(s => s.endsWith('.js')).length, before)
      assert(Math.abs((await page.evaluate(() => scrollY)) - top) <= 1)
      await arrows.nth(1 - side).click()
      assert.equal(await page.locator('aside').getAttribute('data-stop'), null)
      assert.equal(await rail.nth(side === 0
        ? 1
        : 14).getAttribute('aria-pressed'), 'true')
    }
    await checkEnd(1)
    await page.locator('.all').click()
    await page.locator('.allcats .cat').first().click()
    await checkEnd(0)
    await arrows.first().press('ArrowLeft')
    assert.equal(await rail.first().getAttribute('aria-pressed'), 'true')
    await page.waitForFunction(() => document.querySelectorAll('#cards article').length === 46)
    assert.equal(await page.locator('.choose,.total').count(), 0)
    await page.locator('.views button').last().click()
    await page.waitForSelector('#cards.rows')
    assert.equal(await page.locator('.views button').last().getAttribute('aria-pressed'), 'true')
    await checkResourceLinks(page)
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
    const search = page.getByRole('button', { name: '搜索资源或网页' })
    assert.equal(await search.textContent(), '')
    assert.equal(await search.locator('svg').count(), 1)
    const [find, sound] = await page.locator('header .search, header .sound').evaluateAll(nodes => nodes.map((el) => {
      const style = getComputedStyle(el)
      return [
        style.width,
        style.height,
        style.borderRadius,
        style.boxShadow,
      ]
    }))
    assert.deepEqual(find, sound)
    assert.equal(find[0], find[1])
    assert.equal(await search.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)')
    await search.click()
    const input = page.getByRole('textbox', { name: '关键词' })
    await page.waitForSelector('.hits a')
    await page.waitForFunction(() => [
      ...document.querySelectorAll('.providers img'),
    ].filter(el => el.naturalWidth).length === 3)
    const top = async () => (await page.locator('dialog[open]').boundingBox()).y
    const anchor = await top()
    for (const provider of ['百度', '谷歌', '必应', '站内']) {
      await page.getByRole('button', { name: provider }).click()
      assert.equal(await top(), anchor, provider)
    }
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
    await page.waitForSelector('.search:focus', { timeout: 1500 })
    assert(!requests.some(s => s.startsWith('/public/') || s.startsWith('/api/')))
    await page.locator('.sound').click()
    await page.waitForSelector('.playlist button')
    assert.equal(await page.locator('.playlist button').count(), 15)
    await page.waitForFunction(() => document.querySelector('.record img')?.naturalWidth > 0)
    const arrows = await page.locator('.playlist-head button svg path').evaluateAll(nodes => nodes.map(n => n.getAttribute('d')))
    assert.equal(new Set(arrows).size, 2)
    await page.locator('.track button').click()
    await page.waitForFunction(() => document.querySelector('.lyric')?.textContent.includes('看见灯塔'))
    await page.keyboard.press('Escape')
    const progress = () => page.locator('.seek input').evaluate(el => el.valueAsNumber)
    const hidden = await progress()
    await page.waitForTimeout(650)
    assert.equal(await progress(), hidden, '隐藏的面板无需逐次更新进度')
    await page.locator('.sound').click()
    assert(await progress() > hidden, '后台继续播放，重新打开时立即同步')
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
    const bundle = Promise.withResolvers()
    // 预加载失败后浏览器可能再次请求同一模块，保持断网直到错误提示出现。
    const playerBundle = '**/assets/MusicPlayer-*.js'
    await page.route(playerBundle, async (route) => {
      await bundle.promise
      await route.abort()
    })
    await page.locator('.sound').click()
    await page.locator('.radio .shoalLoad').filter({ hasText: '正在加载播放器…' }).waitFor()
    bundle.resolve()
    await page.getByText('播放器加载失败', { exact: true }).waitFor()
    await page.unroute(playerBundle)
    const retry = page.getByRole('button', { name: '重新加载' })
    await retry.waitFor()
    const tracks = Promise.withResolvers()
    await page.route('**/public/v1/music/tracks?*', async (route) => {
      await tracks.promise
      await route.fulfill({ json: {} })
    }, { times: 1 })
    await retry.press('Enter')
    await page.locator('.radio .shoalLoad').filter({ hasText: '正在加载歌单…' }).waitFor()
    assert.equal(await page.locator('.radio .modalHead button:focus').count(), 1, '加载歌单时焦点仍在弹窗内')
    tracks.resolve()
    await page.getByText('歌单加载失败', { exact: true }).waitFor()
    await page.route('**/*.flac', route => route.fulfill({ contentType: 'audio/wav', body: 'bad' }), {
      times: 1,
    })
    await retry.press('Enter')
    await page.getByText('当前歌曲播放失败').waitFor()
    assert.equal(await page.locator('.radio .modalHead button:focus').count(), 1, '重试歌单时焦点仍在弹窗内')
    assert.equal(await page.locator('.lyric').count(), 0)
    await page.getByRole('button', { name: '重试', exact: true }).click()
    await page.waitForSelector('.track.on')
    // 等待 APlayer 默认的两秒跳曲定时器，确认恢复后不会误切歌。
    await page.waitForTimeout(2300)
    assert.equal(await page.locator('.playlist button').first().getAttribute('aria-current'), 'true')
    await page.close()

    const { page: failed } = await open(1440, 900, true)
    await failed.route('**/*.flac', route => route.fulfill({ contentType: 'audio/wav', body: 'invalid' }), { times: 1 })
    await failed.locator('.sound').click()
    await failed.locator('[role=alert] button').click()
    await failed.waitForSelector('.track.on')
    assert.equal(await failed.locator('.playlist button').nth(1).getAttribute('aria-current'), 'true')
    assert.equal(await failed.locator('.radio [role=alert]').count(), 0)
    await failed.close()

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
    await shoreline()
    await manualScroll()
    await headerFade()
    await interruptions()
    await entrance()
    await waterline()
    await seabed()
    await landing()
    await rainbow()
    await diveAlignment()
    await playScene()
    await navigationStates()
    await remount()
    await slowCategory(390, 844, true)
    await slowCategory(1440, 900, false)
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const { page, requests } = await open(width, height, true)
      await catalogStates(width, height)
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
