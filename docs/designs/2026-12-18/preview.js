;(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => [
    ...document.querySelectorAll(s),
  ]
  const A = document.body.className === 'moon'
  const B = document.body.className === 'print'
  const C = !A && !B
  const dir = document.body.dataset.scene ? '../../../../public/images/' : '../../../public/images/'
  const data = window.forestCatalog
  const shapes = {
    arrow: 'M5 19L19 5M6 5H19V18',
    back: 'M5 12L12 5L19 12M12 5V20',
    down: 'M5 9L12 16L19 9',
    left: 'M15 5L8 12L15 19',
    right: 'M9 5L16 12L9 19',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0M16 16L21 21',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
    sound: 'M3 11v3M7.5 7v10M12 3v18M16.5 6v12M21 10v4',
    x: 'M5 5l14 14M19 5L5 19',
    menu: 'M3 6H21M3 12H21M3 18H21',
    folder: 'M3 8V4H9L12 7H21V19H3zM3 10H21',
    book: 'M4 4H10L12 6L14 4H20V19H14L12 21L10 19H4ZM12 6V21',
    框架: 'M12 2L22 7.5L12 13L2 7.5zM2 12l10 5.5L22 12M2 16.5L12 22l10-5.5',
    组件库: 'M3 3h7v7H3zM15 3h6v6h-6zM3 14h7v7H3zM14 14h7v7h-7z',
    数据管理: 'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
    跨端: 'M12 17H2V4h16v4M5 21h6M8 17v4M15 10h7v11h-7z',
    运行时: 'M12 2a10 10 0 1 0 .001 0M10 8v8l6-4Z',
    工具库: 'M9 8V4h6v4M2 8h20v12H2zM2 13h20M10 12v3M14 12v3',
    可视化: 'M4 19v-6M10 19V5M16 19V9M22 19V2',
    动画: 'M13 2L4 14h7l-1 8 10-13h-8Z',
    表单: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
    网页编辑器: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
    国际化: 'M12 2a10 10 0 1 0 .001 0M2 12h20M12 2q-8 10 0 20q8-10 0-20',
    PWA: 'M6 2h12v20H6ZM11 18h2',
    CSS: 'M4 3h16l-2 17-6 2-6-2zM15 8H9l.5 4h5l-.5 4-2 1-2-1',
    构建: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
    测试: 'M8 3h8M10 3v7l-6 10h16l-6-10V3M8 14h8',
    代码质量: 'M3 5l9-3 9 3v6q-1 7-9 11-8-4-9-11zM8 11l3 3 5-5',
  }
  function icon(k, z = 18) {
    return `<svg width="${z}" height="${z}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${C ? 2.35 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[k]}"/></svg>`
  }
  const mark = B
    ? '<path d="M20 0L9 15h5L4 26h6L0 37h40L30 26h6L26 15h5Z"/>'
    : C
      ? '<path stroke="#25294e" stroke-width="2.5" fill="#47dc90" d="M16 4Q20-1 24 4L33 15Q35 19 31 20L38 29Q40 35 32 35H8Q0 35 2 29L9 20Q5 19 7 15Z"/><path stroke="#282550" stroke-width="3" stroke-linecap="round" d="M14 23v2m12-2v2"/><path d="M17 27q3 6 6 0Z"/>'
      : '<path d="M19 1L1 32h6L19 12l5 9h6Zm-7 31h7v6h5v-6h14L26 12l-3 5 6 10H16Z"/>'
  const brand = `<svg width="36" height="36" aria-hidden="true" viewBox="0 0 40 40" fill="currentColor">${mark}</svg>前端森林`
  const anchors = [
    ['博客', 'blog'],
    ['GitHub', 'github'],
    ['主页', 'react'],
    ['音乐', 'music'],
  ]
    .map(
      ([t, u]) =>
        `<a target="_blank" rel="noopener" href="${
          u === 'github'
            ? 'https://github.com/Hub-yang'
            : `https://${u}.huberyyang.site`
        }">${t}${icon('arrow', 13)}</a>`,
    )
    .join('')
  const cats = data
    .map(
      ([name, items], i) =>
        `<button class="cat" data-i="${i}" aria-pressed="false">${icon(name, 19)}<strong>${name}</strong><small>${items.length}</small></button>`,
    )
    .join('')
  function views() {
    return `<div class="views"><button aria-label="卡片视图">${icon('grid', 17)}</button><button aria-label="列表视图">${icon('list', 19)}</button></div>`
  }
  const title = A
    ? '<span class="eyebrow">RESOURCE EXPLORER</span><h1>资源探索</h1><p>16 个分类 <i></i> 411 项前端资源</p>'
    : B
      ? '<div class="kicker"><b>前端资源索引</b> / 16 个分类 · 411 项资源</div><h1>Forest Index<sup>✳</sup></h1>'
      : `<h1>探索工具岛<span>!</span></h1><p>${icon('folder')}16 个分类 <i></i>${icon('book')}411 项资源</p>`
  const intro = `<div class="intro wrap"><div>${title}</div>${
    A || document.body.dataset.scene
      ? ''
      : `<img alt="" src="${B ? 'print' : 'island'}.svg">`
  }</div>`
  const catbox = `<aside><div class="cathead">${icon('grid', 16)}资源分类<small>16</small></div><div class="rail">${cats}</div></aside>`
  document.body.insertAdjacentHTML(
    'afterbegin',
    `
<header><div class="wrap bar"><button class="brand" aria-label="前端森林，回到首页">${brand}</button><nav>${anchors}</nav><button class="search">${icon('search', 19)}<span>搜索资源或网页</span><kbd>/</kbd></button><button class="sound" aria-label="音乐播放器">${icon('sound', 20)}</button><button class="menu" aria-label="网站导航">${icon('menu', 20)}</button></div></header>
<section id="hero"><div id="heroText"><span>前端资源一站式导航</span><b>前端森林</b></div>${(document.body.dataset.scene
    ? []
    : [
        'bird1',
        'bird2',
        'forest',
        'rocks',
        'water',
      ])
    .map(x => `<img alt="" id="${x}" src="${dir}${x}.png">`)
    .join('')}<button id="enter">探索资源 ${icon('down')}</button></section>
<main><div class="land">${intro}</div><div class="wrap layout">
${catbox}
<section class="results"><div class="heading"><button class="choose" aria-label="选择分类"><b></b>${icon('down', 19)}</button><span class="total"></span>${
    C
      ? `<div class="paging"><button aria-label="上一分类">${icon('left', 17)}</button><button aria-label="下一分类">${icon('right', 17)}</button></div>`
      : ''
  }<div class="fill"></div><button class="all">${icon('grid', 16)}全部分类</button>${views()}</div>
<div id="cards"></div></section></div>
<footer class="wrap">© HuberyYang 2022 – 2026 <button class="return">返回首页 ${icon('back', 17)}</button></footer></main>
<dialog><div class="box"></div></dialog>
`,
  )
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const behavior = () => (motion.matches ? 'instant' : 'smooth')
  function jump() {
    scrollTo({
      top: $('main').offsetTop - $('header').offsetHeight,
      behavior: behavior(),
    })
  }
  function topPage() {
    scrollTo({
      top: 0,
      behavior: behavior(),
    })
  }
  $('#enter').onclick = jump
  $('.brand').onclick = $('.return').onclick = topPage
  history.scrollRestoration = 'manual'
  let current = 0
  let isList = B
  const priority = [
    'Vue.js',
    'React',
    'Svelte',
    'Nuxt',
    'Next.js',
    'Astro',
    'Angular',
    'SolidJS',
    'Preact',
    'Vue Router',
    'React Router',
    'Qwik',
  ]
  data[0][1].sort((a, b) => (priority.indexOf(a[0]) + 1 || 99) - (priority.indexOf(b[0]) + 1 || 99))
  const colors = [
    '#51e7ac',
    '#61d6ff',
    '#ff895d',
    '#43dda9',
    '#b2b5fa',
    '#f89ada',
    '#f36a88',
    '#85a5ff',
    '#bc94fa',
  ]
  const pastels = [
    '#c6f7de',
    '#caecff',
    '#ffddc3',
    '#dbf7bc',
    '#e3ddff',
    '#ffe0ec',
    '#ffced7',
    '#d8e6ff',
    '#ffeaa5',
  ]
  function card([name, info, img, zh, en], i) {
    const style = `--t:${colors[i % 9]};--bg:${pastels[i % 9]};--angle:${(i % 2
      ? 1
      : -1) * (4 + (i % 4))}deg`
    const external = (url, t) => `<a target="_blank" rel="noopener" href="${url}">${t}</a>`
    return `<article style="${style}"><span class="num">${String(i + 1).padStart(2, '0')}</span>
<div class="logo"><img src="${dir + img}" decoding="async" alt=""></div>
<h3><a href="${zh || en}" target="_blank" rel="noopener">${name}</a></h3><p>${info}</p>
<div class="langs">${zh
    ? external(zh, '中文')
    : ''}${en
    ? external(en, 'EN')
    : ''}</div>
<span class="go">${icon('arrow', B ? 21 : 18)}</span></article>`
  }
  function show(i, animate = true) {
    const [name, items] = data[i]
    const was = current
    const h = $('.heading')
    const old = h.getBoundingClientRect().top
    const head = $('header').offsetHeight
    const anchor = old < head && animate
    current = i
    $$('.rail button').forEach((b, j) => b.setAttribute('aria-pressed', j === i))
    $('.choose b').textContent = name
    $('.total').textContent = B
      ? `[ ${items.length} ]`
      : items.length
    const cards = $('#cards')
    cards.className = isList ? 'rows' : 'tiles'
    $$('.views button').forEach((b, j) => b.setAttribute('aria-pressed', Number(isList) === j))
    cards.innerHTML = items.map(card).join('')
    if (anchor)
      scrollTo({ top: scrollY + old - head - 8, behavior: 'instant' })
    if (C || (B && matchMedia('(max-width:620px)').matches)) {
      const b = $$('.rail .cat')[i]
      const rail = $('.rail')
      rail.scrollTo({
        left: b.offsetLeft - (rail.clientWidth - b.clientWidth) / 2,
        behavior: animate
          ? behavior()
          : 'instant',
      })
    }
    if (!motion.matches && animate) {
      const sign = was <= i
        ? 1
        : -1
      if (i !== was) {
        const choice = $('.rail [aria-pressed=true]')
        if (A) {
          choice.animate(
            [
              { transform: `translateY(${-sign * 9}px)`, opacity: 0.65 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 230, easing: 'ease-out' },
          )
        }
        if (B) {
          choice.animate(
            [
              {
                clipPath: sign > 0
                  ? 'inset(0 100% 0 0)'
                  : 'inset(0 0 0 100%)',
              },
              { clipPath: 'inset(0)' },
            ],
            { duration: 190, easing: 'ease-out' },
          )
        }
        if (C) {
          choice.animate(
            [
              { transform: 'scale(.87)' },
              { transform: 'scale(1.035)', offset: 0.65 },
              { transform: 'none' },
            ],
            { duration: 300, easing: 'ease-out' },
          )
        }
      }
      const shift = B
        ? `translateX(${sign * 22}px)`
        : C ? 'translateY(17px) scale(.965)' : 'translateY(10px)'
      Array.from(cards.children)
        .slice(0, 16)
        .forEach((el, k) =>
          el.animate(
            [
              { opacity: 0.45, transform: shift },
              { opacity: 1, transform: 'none' },
            ],
            {
              duration: C
                ? 355
                : B ? 230 : 290,
              delay: Math.min(k, 6) * (C ? 16 : 11),
              easing: C ? 'cubic-bezier(.18,.85,.24,1.22)' : 'cubic-bezier(.2,.78,.2,1)',
              fill: 'backwards',
            },
          ),
        )
    }
  }
  $('.rail').onclick = (e) => {
    const b = e.target.closest('.cat')
    if (b && +b.dataset.i !== current)
      show(+b.dataset.i)
  }
  $('.rail').onkeydown = (e) => {
    const delta = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: 1,
      ArrowLeft: -1,
    }[e.key]
    if (!delta)
      return
    e.preventDefault()
    const i = (+e.target.dataset.i + 16 + delta) % 16
    const target = $$('.rail .cat')[i]
    target.focus({ preventScroll: true })
    if (A) {
      const aside = $('aside')
      const y = target.getBoundingClientRect().top - aside.getBoundingClientRect().top
      if (y < 0 || y + target.offsetHeight > aside.clientHeight) {
        aside.scrollBy({
          top: y - aside.clientHeight / 2,
          behavior: behavior(),
        })
      }
    }
    show(i)
  }
  $$('.views button').forEach(
    (b, i) =>
      (b.onclick = () => {
        if (isList !== Boolean(i)) {
          isList = !!i
          show(current)
        }
      }),
  )
  $$('.paging button').forEach((b, i) => (b.onclick = () => show((current + 15 + i * 2) % 16)))
  const dialog = $('dialog')
  const box = $('.box')
  function modal(t, content) {
    box.innerHTML = `<div class="modalHead"><strong>${t}</strong><button aria-label="关闭">${icon('x', 20)}</button></div>${content}`
    $('.modalHead button').onclick = () => dialog.close()
    dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog)
      dialog.close()
  }
  $('.menu').onclick = () => modal('网站导航', `<div class="navlinks">${anchors}</div>`)
  $('.all').onclick = $('.choose').onclick = () => {
    modal('全部分类', `<div class="allcats">${cats}</div>`)
    $$('.allcats button').forEach((b, j) => {
      b.setAttribute('aria-pressed', j === current)
      b.onclick = () => {
        dialog.close()
        show(j)
      }
    })
  }
  const list = data.flatMap(([label, items]) => items.map(x => [...x, label]))
  function search() {
    modal(
      '搜索',
      `<div class="providers">${['站内', '百度', '谷歌', '必应'].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</div><form>${icon('search')}<input aria-label="关键词" placeholder="输入名称或描述" autocomplete="off"><button aria-label="搜索">${icon('arrow')}</button></form><div class="hits"></div>`,
    )
    let source = 0
    const input = $('input')
    const hits = $('.hits')
    function update() {
      const q = input.value.trim().toLowerCase()
      input.placeholder = source ? '输入网页搜索关键词' : '输入名称或描述'
      if (source) {
        hits.textContent = `按回车打开${['', '百度', '谷歌', '必应'][source]}搜索`
        return
      }
      const matches = list.filter(([t, d]) => `${t} ${d}`.toLowerCase().includes(q))
      hits.innerHTML
        = matches
          .slice(0, q ? 411 : 5)
          .map(
            ([t, , img, zh, en, label]) =>
              `<a href="${zh || en}" target="_blank" rel="noopener"><img alt="" src="${dir}${img}">${t}<small>${label}</small>${icon('arrow', 16)}</a>`,
          )
          .join('') || '没有匹配的资源，试试其他关键词'
    }
    $('.providers').onclick = (e) => {
      if (!e.target.matches('button'))
        return
      source = $$('.providers button').indexOf(e.target)
      $$('.providers button').forEach((b, i) => b.setAttribute('aria-pressed', i === source))
      update()
      input.focus()
    }
    $('form').onsubmit = (e) => {
      e.preventDefault()
      if (!input.value.trim())
        return
      if (!source) {
        $('.hits a')?.click()
        return
      }
      window.open(
        [
          '',
          'https://www.baidu.com/s?wd=',
          'https://www.google.com/search?q=',
          'https://cn.bing.com/search?q=',
        ][source] + encodeURIComponent(input.value.trim()),
        '_blank',
        'noopener',
      )
    }
    input.oninput = update
    update()
    input.focus()
  }
  $('.search').onclick = search
  document.addEventListener('keydown', (e) => {
    if (
      !e.isComposing
      && !dialog.open
      && !e.metaKey
      && !e.ctrlKey
      && (e.key === '/' || (e.key === 'Enter' && e.target === document.body))
    ) {
      e.preventDefault()
      search()
    }
  })
  $('.sound').onclick = () => {
    modal(
      '音乐播放器 · 交互预览',
      `<div class="track"><div class="record">${icon('sound', 35)}</div><div><b>Mojito</b><p>周杰伦</p></div><button>播放</button></div><div class="line"><i></i></div><p>仅预览播放状态，不加载音频。</p>`,
    )
    $('.track button').onclick = (e) => {
      const on = box.querySelector('.track').classList.toggle('on')
      e.target.textContent = on ? '暂停' : '播放'
    }
  }
  function parallax() {
    const y = scrollY
    if (motion.matches || y > innerHeight + 100)
      return
    for (const [id, x, v] of [
      ['bird1', 0.04, -0.03],
      ['bird2', -0.1, -0.03],
      ['forest', 0, 0.55],
      ['rocks', 0, -0.12],
      ['water', 0, 0.01],
      ['enter', 0, 0.75],
      ['heroText', 0, -0.09],
    ])
      $(`#${id}`).style.translate = `${y * x}px ${y * v}px`
  }
  show(0, false)
  if (document.body.dataset.scene)
    return
  addEventListener('scroll', parallax, { passive: true })
  if (location.hash !== '#home')
    scrollTo(0, $('main').offsetTop - $('header').offsetHeight)
  parallax()
})()
