// 同一尺寸与种子生成相同图层，重排时不随机改变构图。
export function coralScene(W, depth, nightMode, status) {
  const eyes = status === 500
    ? 'M22-123l14 5-14 5M76-123l-14 5 14 5'
    : status === 404
      ? 'M30-120v5M68-120v5'
      : 'M24 -118q5 -11 10 0M65 -119q5 -11 10 0'
  const mouth = status ? 'M45-107a5 5 0 1 0 10 0a5 5 0 1 0-10 0' : 'M42 -114Q51 -111 59 -114Q51 -92 42 -114'
  let seed = 204
  const n = (a, b) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647)
  const rep = (k, f) => Array.from({
    length: k,
  }, (_, i) => f(i)).join('')
  const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const p = (d, c, a = '') => `<path d="${d}" fill="${c}" ${a}/>`
  const g = (x, y, s, ch, a = '') => `<g transform="translate(${pt(x, y)}) scale(${s})" ${a}>${ch}</g>`
  const circle = (x, y, r, c, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`
  const oval = (x, y, w, h, c, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" ${a}/>`
  const layer = (y, x, ch) => `<g data-y="${y}" data-x="${x}">${ch}</g>`
  const btn = (id, name, ch) => `<g id="${id}" role="button" tabindex="0" aria-label="${name}">${ch}</g>`
  const grad = (id, l, rad = false) => `<${rad ? 'radial' : 'linear'}Gradient id="${id}" ${rad ? '' : 'x2="0" y2="1"'}>${l.map((c, i) => `<stop offset="${i / (l.length - 1)}" stop-color="${c}"/>`).join('')}</${rad ? 'radial' : 'linear'}Gradient>`
  const star = (x, y, s) => g(x, y, s, `<path class="glint" fill="#fffbe3" style="animation-delay:-${n(0, 4)}s" d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12"/>`)
  const fir = 'M0 -100L-5 -78L-3 -79L-10 -68L-6 -69L-13 -58L-9 -59L-18 -47L-9 -50L-20 -36L-13 -38L-25 -22L-13 -26L-28 -10L-3 -15L-3 0H3V-14L26 -9L15 -25L23 -22L12 -38L21 -35L10 -52L17 -48L7 -62L12 -59L5 -76L8 -73Z'
  const pine = (x, y, s, c) => `<path d="${fir}" transform="translate(${pt(x, y)}) scale(${s})"${c
    ? ` fill="${c}"`
    : ''}/>`
  const ink = '#102e48'
  const iv = '#fff4d9'
  const m = W < 900
  const t = W < 660
  const u = Math.min(W / 1410, 1.12)
  const k = t
    ? 0.59
    : Math.max(0.69, u)
  const sunX = W * (m ? 0.808 : 0.805)
  const sunY = m ? 145 : 176
  const r = m ? 31 : 48
  const hz = 605
  let ct = 0
  let day = ''
  let night = ''
  function color(a, b) {
    const id = `--c${ct++}`
    day += `${id}:${a};`
    night += `${id}:${b};`
    return `var(${id})`
  }

  const sky = [
    color('#46bffa', '#0e1746'),
    color('#8ce0fa', '#263874'),
    color('#fff0c4', '#6c69a0'),
    color('#ffbf92', '#f59587'),
  ]
  const sea = [
    color('#89f2de', '#62bad0'),
    color('#21cfd2', '#156b99'),
    color('#0297bd', '#173977'),
    color('#006caa', '#112960'),
  ]
  const water = color('#ffefba', '#abedff')
  const bottom = 'var(--deep-water)'
  let defs = grad('sky', sky) + grad('sea', sea) + grad('dive', [
    color('#16bbca', '#215a94'),
    color('#0b95bb', '#174275'),
    bottom,
    bottom,
  ]) + grad('sun', [
    color('#fff59b', '#fff9dd'),
    color('#ffbd2f', '#ffecb6'),
  ]) + grad('shine', ['#fff6b0', '#fff4a200'], true) + grad('ice', ['#a3f7ff88', '#b1e8ff00'], true) + grad('reefSun', ['#c2ffef40', '#b5fff700']) + grad('fog', [
    color('#ffedc6aa', '#9ad2df77'),
    '#fff9d700',
  ], true)
  defs += '<path id="gull" d="M-27 -7Q-11 -11 0 1Q9 -13 27 -12Q9 -8 1 5L-2 5Q-11 -5 -27 -7"/>'
  let a = `<rect y="-5" width="${W}" height="660" fill="url(#sky)"/>`
  a += layer(415, 0, `<g id="stars" class="lit">${rep(W / 14, () => circle(n(0, W), n(12, 480), n(0.6, 2.1), '#fffbe9'))}${rep(W / 55, () => star(n(0, W), n(45, 460), n(0.2, 0.65)))}</g>`)
  function cloud(x, y, s) {
    const z = color('#fffef2', '#878ac0')
    const c = color('#ffdcc6', '#535b96')
    return g(x, y, s, `<g class="breeze"><path fill="${z}" d="M-130 12Q-98 9 -90 -2Q-87 -25 -55 -22C-56 -55 -15 -67 6 -50C31 -95 100 -78 99 -31Q121 -34 132 -9Q173 -12 185 7L242 14Z"/><path d="M-108 12Q-75 7 -53 -3Q-33 -31 3 -22Q37 -52 57 -11Q92 -34 111 -6Q140 -11 163 8L209 14Z" fill="${c}" opacity=".64"/><path d="M-92 19h148m22 0h40m-88 9h75" stroke="${z}" stroke-width="4"/></g>`, `opacity="${0.92}"`)
  }
  a += layer(385, -38, `<g class="mist">${cloud(-21, 304, `${k * 0.86} ${k * 0.63}`)}${cloud(W * 0.97, 275, `${k} ${k * 0.86}`)}${cloud(W * 0.342, 412, `${k * 0.61} ${k * 0.31}`)}${cloud(W * 0.592, m ? 481 : 516, `${k * 0.67} ${k * 0.32}`)}</g>`)
  let target = `<g class="dim"><circle r="${r * 3.15}" fill="url(#shine)" opacity=".58"/>${g(0, 0, r / 53, `<g class="sunrays" stroke="#ffdf4b" stroke-width="9">${rep(12, i => `<path transform="rotate(${i * 30})" d="M0 -68V-85"/>`)}</g>`)}</g>
<circle r="${r * 3.2}" fill="url(#ice)" class="lit"/><circle id="orbSurface" r="${r}" fill="url(#sun)"/>`
  target += g(0, 0, r / 53, `<g class="lit" fill="#f1dfaf"><circle cx="-27" cy="-23" r="7"/><circle cx="12" cy="35" r="5"/><circle cx="25" cy="-26" r="9"/></g>
<g id="expression" stroke-linecap="round">
<g fill="${color('#ff8f53', '#f3b99d')}"><ellipse cx="29" cy="10" rx="9" ry="5.4"/><ellipse cx="-29" cy="10" rx="9" ry="5.4"/></g>
<path id="eyelids" stroke="${ink}" stroke-width="4.4" fill="none"/>
<path id="smile" stroke="${ink}" stroke-width="2.7" fill="#a34836"/><path id="tongue" fill="#ff9774"/></g>`)
  a += layer(330, -24, g(sunX, sunY, 1, `<g id="disc">${target}</g>${btn('orb', nightMode ? '切回白昼' : '切换夜色', circle(0, 0, r * 1.34, 'transparent'))}`))
  const daycloud = color('#fffef5', '#a5c3ee')
  const shade = color('#bae9ff', '#6481ba')
  const cx = W * (m ? 0.19 : 0.119)
  const cy = m ? 146 : 188
  const cs = m
    ? Math.min(W / 737, 0.92)
    : k * 0.97
  const bx = W * (m ? 0.157 : 0.226)
  const by = m ? 506 : 349
  const bs = m
    ? Math.min(W / 910, 0.66)
    : k * 0.76
  const drop = color('#2988ed', '#a3f4ff')
  const fleck = `<g id="drops" opacity="0">${rep(23, i => `<path stroke="${drop}" stroke-width="3.6" d="M${i * 5.65 - 66} 28l-4 11" opacity="0"/>`)}</g>`
  const rainArt = `<g id="weather"><g id="puff"><path d="M-54 27C-102 27 -96 -23 -60 -24Q-52 -53 -23 -44C0 -84 48 -64 51 -29C95 -24 94 27 56 27Z" stroke="${ink}" stroke-width="3.8" fill="${daycloud}"/>
<path d="M-86 1Q-77 13 -51 13H59Q72 13 79 3Q75 25 52 25H-52Q-81 25 -86 1" fill="${shade}"/>
<path d="M-13 -40Q3 -60 25 -47" fill="none" stroke="${shade}" stroke-width="5"/>
<g id="cloudFace"><g id="gaze"><g class="eye" fill="${ink}">${[-20, 17].map(x => oval(x, -6, 5.4, 7.65, ink) + circle(x - 1, -8.65, 1.65, '#fffef9')).join('')}</g></g>
<path d="M-8 -2q6 10 13 0" stroke="${ink}" stroke-width="3.7" fill="none"/><g fill="#ff9184"><ellipse cx="-31" cy="1" rx="8" ry="4.7"/><ellipse cx="29" cy="1" rx="8" ry="4.7"/></g></g></g></g>`
  const ember = color('#ff6446', '#cd4461')
  const cream = color('#fff6ce', '#ffdf82')
  const flight = `<g id="flight"><g id="envelope">
<g id="charge"><g class="dim" stroke="#402f46" stroke-width="3.3">
<path d="M-20 40L-13 83H13L20 40" stroke="${ink}" fill="none"/>
<path d="M-25 50C-40 31 -66 8 -66 -33C-66 -115 66 -115 66 -33C66 8 40 31 25 50Z" fill="${ember}"/>
<path d="M-15 50C-77 -39 -28 -91 0 -94Q-25 -42 -5 50ZM15 50C77 -39 28 -91 0 -94Q25 -42 5 50Z" fill="${cream}" stroke-width="2.1"/>
<path d="M-65 -26Q-33 4 0 -24Q33 4 65 -26" fill="none" stroke-width="2.5"/>
<path d="M-56 -37Q-56 -59 -37 -74" stroke="#fff9c7" stroke-width="5" fill="none"/>
<circle cy="-21" r="22" fill="#ffefb7"/><path d="M-14 -11L-7 -22H-11L0 -37L11 -22H7L14 -11Z" fill="#45ca78" stroke-width="2"/>
<rect x="-25" y="45" width="50" height="10" rx="5" fill="#ffae36"/><rect x="-16" y="78" width="32" height="20" rx="5" fill="#ffad35"/>
<rect x="-20" y="74" width="40" height="8" rx="3" fill="#ffde58"/>
</g><g class="lit"><circle cy="-20" r="153" fill="url(#shine)" opacity=".52"/><path d="M0 59V95" stroke="#ffd765" stroke-width="3"/><path d="M-18 55Q-45 25 -51 -22C-55 -70 -28 -87 0 -87C28 -87 55 -70 51 -22Q45 25 18 55Z" stroke="#ffb558" stroke-width="3" fill="url(#lamp)"/>
<path d="M-14 55Q-50 -56 0 -86Q50 -56 14 55" fill="none" stroke="#fffdb6" stroke-width="2.6"/><path fill="#fffbe3" d="M0 -52Q4 -24 25 -20Q3 -17 0 13Q-3 -17 -25 -20Q-4 -24 0 -52"/>
<rect x="-21" y="52" width="42" height="10" rx="5" fill="#ff9842"/><path d="M0 73L8 85L0 99L-8 85Z" fill="#fff3a2"/></g>
<g id="fire"><circle cy="58" r="85" fill="url(#shine)"/><path d="M0 35Q21 60 0 72Q-17 65 0 35" fill="#ffb52c"/><path d="M0 49Q14 65 0 71Q-10 64 0 49" fill="#fffadd"/></g></g></g></g>`
  defs += '<linearGradient id="beamLight"><stop stop-color="#fff9bd" stop-opacity="0"/><stop offset="1" stop-color="#fff898"/></linearGradient>'
  defs += grad('lamp', ['#ffce54', '#ff8664', '#ffbe3d'])
  const trail = `<g id="meteors">${rep(5, i => g((i * 0.14 + 0.32) * W, 85 + i % 2 * 38, k, `<g opacity="0"><path d="M0 0L125 -51L4 4Z" fill="#ffef94" opacity=".76"/>${circle(0, 0, 5, '#fffce0')}</g>`))}</g>`
  const arc = `<g id="arc" opacity="0">${[
    '#ff7662',
    '#ffaf52',
    '#ffed89',
    '#60e0a4',
    '#6dbfff',
    '#c7a3ff',
  ].map((c, i) => p(`M-180 15Q0 ${-268 + 13 * i} 180 15`, 'none', `stroke="${c}" stroke-width="7" pathLength="1"`)).join('')}</g>`
  // 原弧跨度 360，横屏取约三分之一屏宽，超宽屏限制拱高，避免碰到云朵。
  const arcScale = m
    ? W / 720
    : Math.min(W / 1080, 1.65)
  const arcX = m
    ? W * 0.263
    : Math.max(W * 0.143, 180 * arcScale + W * 0.014)
  a += layer(350, -75, trail)
  a += layer(220, -45, g(arcX, m ? 537 : 489, arcScale, arc))
  function ridge(pts, fill, trees, rough = 0) {
    const edge = []
    const inc = W / 205
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const nn = Math.ceil((x1 - x0) * W / inc)
      for (let j = 0; j < nn; j++) {
        const x = (x0 + (x1 - x0) * j / nn) * W
        edge.push([x, y0 + (y1 - y0) * j / nn + (m
          ? Math.sin(x / W * Math.PI) * 39
          : 0) + rough * (Math.sin(x / 12) * 0.44 + Math.sin(x / 25) * 0.7 + n(-0.56, 0.56))])
      }
    }
    const slope = p(`M${edge.map(([x, y]) => pt(x, y)).join('L')}V680H-120Z`, fill)
    if (!trees)
      return slope
    // 由整片松林完成一次换色，树木只继承颜色，保留每棵树的坐标和比例。
    const forest = edge.map(([x, y]) => n(0, 1) < 0.76
      ? pine(x, y + 6, trees * n(0.08, 0.35) * k)
      : '').join('')
    return `${slope}<g fill="${fill}">${forest}</g>`
  }

  const mountain = color('#7dc6c1', '#535b8c')
  const snow = color('#fff5d7', '#a6abda')
  const crownY = m ? 401 : 376
  a += '<g class="ridges">'
  a += layer(226, -54, ridge([
    [-0.12, 442],
    [0.03, 357],
    [0.096, 415],
    [0.141, 393],
    [0.263, 488],
    [0.345, 454],
    [0.443, 528],
    [0.54, 561],
    [0.64, 466],
    [0.676, 481],
    [0.762, crownY],
    [0.813, 425],
    [0.886, 367],
    [1.15, 346],
  ], mountain, 0, 7) + g(W * 0.762, crownY + (m ? 32 : 0), `${Math.min(1.14, W / 1490)} 1`, p('M0 0L-67 72L-22 38L-27 53L-1 27L24 47L22 36L53 51Z', snow, 'opacity=".9"')) + oval(W * 0.32, 504, W * 0.36, 80, 'url(#fog)'))
  a += layer(159, -35, ridge([
    [-0.1, 332],
    [0, 398],
    [0.12, 457],
    [0.16, 445],
    [0.21, 484],
    [0.275, 463],
    [0.38, 535],
    [0.46, 574],
    [0.54, 538],
    [0.607, 524],
    [0.683, 468],
    [0.714, 475],
    [0.846, 405],
    [1.1, 444],
  ], color('#4fabaf', '#3c5280'), 0.48, 7) + oval(W * 0.72, 519, W * 0.30, 55, 'url(#fog)'))
  a += layer(95, 32, ridge([
    [-0.1, 422],
    [0.074, 461],
    [0.145, 518],
    [0.206, 508],
    [0.315, 569],
    [0.368, 559],
    [0.462, 604],
    [0.555, 583],
    [0.615, 551],
    [0.659, 561],
    [0.804, 491],
    [1.1, 505],
  ], color('#2a9795', '#244372'), 0.85, 5) + oval(W * 0.45, 594, W * 0.36, 50, 'url(#fog)'))
  a += '</g>'
  a += layer(244, -74, g(cx, cy, cs, fleck + btn('raincloud', '轻点云朵，下一场太阳雨', rainArt)))
  a += layer(126, 50, g(bx, by, bs, btn('balloon', '轻点放飞，按住蓄力后松手飞得更高', flight + oval(0, 0, 67, 100, 'transparent'))))
  const bird = g(W * 0.734, m ? 472 : 326, k * 0.76, `<g id="birds" fill="${'#fffef5'}">${rep(4, i => `<use href="#gull" transform="translate(${[-34, 24, 57, 94][i]} ${[0, -33, 16, -6][i]}) scale(${[0.85, 0.65, 0.42, 0.38][i]})"/>`)}</g>`)
  a += layer(276, 113, bird)
  a += layer(23, 0, `<rect width="${W}" y="${hz}" height="585" fill="url(#sea)"/>${rep(W / 5, () => {
    const y = n(hz + 3, 949)
    return oval(n(0, W), y, n(2, 29), n(0.45, 2.2), n(0, 1) > 0.28
      ? 'white'
      : ink, `opacity="${n(0.09, 0.43)}"`)
  })}${g(sunX - W * 0.22, hz + 4, 1, rep(88, i => oval(n(-25 - i * 0.78, 25 + i * 0.78), i * 3, n(6, 54), n(0.7, 2.4), 'inherit', `opacity="${n(0.29, 0.84)}"`)), `fill="${water}"`)}`)
  const dark = color('#137474', '#143651')
  const moss = color('#23b67b', '#15506a')
  const light = color('#9ad941', '#257763')
  const stone = color('#406687', '#263750')
  let coast = `<path d="M-520 0L-411 -20L-323 -25L-280 -50L-226 -64L-203 -96L-130 -93L-52 -152L55 -177V10H-498Z" fill="${dark}"/>
<path d="M-390 5L-310 -31L-276 -32L-232 -83L-185 -112L-99 -100L-34 -140L70 -130V10Z" fill="${stone}"/>
<path d="M-348 -8L-306 -28L-291 -25L-232 -83L-185 -105L-32 -121L-104 -94L-159 -89L-182 -9L-195 -33L-177 -87L-220 -66L-269 2L-259 -36L-295 3Z" fill="${color('#ffa468', '#525080')}"/>
<path d="M-275 -47L-220 -108Q-170 -121 -146 -112Q-26 -166 58 -179L54 -110Q-42 -126 -144 -91Q-212 -108 -275 -47" fill="${light}"/>`
  coast += `<g id="grove">${rep(23, i => pine(i * 14 - 301, -49 - i * 4.9 + Math.sin(i) * 8, n(0.4, 1.12) * 0.94, i % 2
    ? moss
    : dark))}</g>`

  coast += g(-181, -94, 1, `<g stroke="${ink}" stroke-width="3.4"><path d="M17 2V-54H99V2Z" fill="${color('#ffefbc', '#7693be')}"/><path d="M9 -47L38 -76H86L110 -47Z" fill="#f65d3f"/><path d="M60 -47L83 -75L105 -47V2H60Z" fill="${color('#fff8dc', '#adc5df')}"/><path d="M73 -8V-27H90V-8Z" fill="#ffcc4a"/>
<path d="M-45 1L-28 -145H27L45 1Z" fill="${color('#fff9df', '#abbbd9')}"/>
<path d="M-37 -67L33 -98L38 -57L-42 -23Z" fill="${color('#ff603e', '#c44d52')}"/><path d="M6 -144H26L43 0H17Z" fill="#22285b" stroke="none" opacity=".2"/>
<path d="M-9 0V-20A9 9 0 0 1 9 -20V0M-4 -93V-103a5 5 0 0 1 10 0v10Z" fill="${ink}"/>
<path fill="#ef614d" d="M-38 -143H38V-132H-38Z"/><path d="M-37 -144V-158H37V-144M-21 -144V-185H21V-144M0 -185V-218" fill="none"/><path d="M-20 -145V-184H20V-145Z" fill="#ffd349"/><path d="M-9 -145V-185H9V-145" fill="#fff7bb"/>
<path d="M-30 -184Q0 -228 30 -184Z" fill="#f24b32"/><path d="M0 -214V-237L-43 -229L0 -220Z" fill="#ffce3e"/></g>
<g class="lit"><circle cy="-165" r="69" fill="url(#shine)"/><path d="M0 -165L-393 -67L-393 12Z" fill="url(#beamLight)" opacity=".52"/></g>
<g id="flash" opacity="0"><path d="M0 -164L-468 -6L-468 98Z" fill="url(#beamLight)" opacity=".88"/><circle cy="-166" r="88" fill="url(#shine)"/></g>`)
  coast += rep(16, i => oval(-215 + i * 18, -91 + n(-5, 4), n(13, 31), n(4, 13), i % 3
    ? moss
    : light))

  coast += rep(29, i => oval(-455 + i * 18, n(-4, 8), n(6, 46), n(1, 5), '#fffcee', 'opacity=".77"'))
  coast += btn('signal', '点亮灯塔，呼唤鲸鱼', oval(-179, -193, 76, 153, 'transparent'))
  const shoreScale = t
    ? W / 1000
    : Math.min(1.07, Math.max(0.73, u * 0.915))
  a += layer(12, 48, g(W + 5, hz + 24, shoreScale, coast))
  a += layer(-6, -59, g(0, hz + 27, k, rep(20, i => pine(i * 13, 0, (21 - i) * n(0.045, 0.12), i % 2
    ? dark
    : moss)) + p('M-90 -180 Q15 -98 83 -87T191 -26L304 3H-90Z', dark) + p('M-90 -63Q72 -26 147 -20T298 2H-90Z', moss)))
  a += layer(0, 0, g(W * (m ? 0.60 : 0.585), hz + 76, k, `<g id="surprise" opacity="0">${'<path fill="#3a91de" stroke="#0e385e" stroke-width="4" d="M-13 8Q-6 -25 -51 -28Q-75 -28 -90 -65Q-22 -65 0 -39Q24 -68 81 -65Q72 -32 42 -29Q9 -23 13 8"/><path stroke="#90d7fc" stroke-width="5" fill="none" d="M-73 -57Q-27 -54 -8 -35"/>'}</g><g id="spray" opacity="0">${rep(20, () => circle(n(-93, 93), n(-28, 4), n(1, 5), '#fffcea'))}${oval(0, 7, 109, 6, '#fffbe6')}</g>`))
  // 浪面从 -220 起笔，右侧需留出视差 139 和摆动 42 的最大左移。
  const waveCount = Math.ceil((W + 220 + 139 + 42) / 524)
  function surf(y, amplitude, fill, strokeWidth) {
    let crest = `M-220 ${y}`
    for (let i = 0; i < waveCount; i++)
      crest += `q131 ${-amplitude} 262 0t262 0`
    return p(`${crest}v460H-220Z`, fill) + p(crest, 'none', `stroke="#ccffec" stroke-width="${strokeWidth}"`)
  }
  a += layer(-31, -122, `<g class="swell">${surf(731, 41, color('#0bb6c0', '#14548a'), 3)}</g>`)
  const wood = color('#d96629', '#ab4d36')
  const sail = color('#ff7134', '#ff764a')
  const boat = `<g stroke="${ink}" stroke-width="4.4">
<path d="M-34 -37L-56 -267" stroke-width="9"/><path d="M-34 -37L-56 -267" stroke-width="4" stroke="#dd8432"/>
<path id="pennant" d="M-55 -259C-99 -280 -96 -235 -144 -244Q-108 -216 -85 -237Q-74 -244 -54 -242Z" fill="#ff5e37"/>
<path d="M-156 -66Q-139 -175 -53 -227L-39 -67Z" fill="${color('#fff7dc', '#f1c6a9')}"/>
<path fill="${sail}" stroke="none" d="M-147 -104Q-105 -127 -45 -133L-42 -101Q-110 -92 -152 -74ZM-120 -163Q-101 -193 -54 -223L-51 -186Q-103 -176 -120 -163"/>
<path d="M-159 -65L-25 -65" stroke-width="7"/>
<path d="M-45 -214L35 -96H-32Z" fill="#ffb942"/>
<g id="cap"><path d="M-25 -46Q-40 -48 -26 -64L-6 -86Q-29 -81 -10 -103L7 -122Q-12 -121 1 -137L40 -176Q45 -182 51 -175L94 -135Q102 -123 83 -124L104 -98Q115 -83 94 -86L113 -59Q121 -44 101 -43Z" fill="#27c97a"/>
<path d="M-10 -105L7 -123Q-10 -123 1 -138L42 -176Q46 -179 51 -175L95 -133Q103 -122 81 -124L98 -103Q83 -107 75 -115Q61 -99 38 -110Q22 -94 14 -103L-8 -94Z" fill="#96e851" stroke="none"/>
<g transform="rotate(-13 38 -166)"><path fill="#fffbe8" d="M8 -155C-34 -190 27 -209 48 -207C89 -205 96 -174 75 -166L70 -150Z"/><path d="M8 -156Q32 -174 75 -164L86 -157Q61 -147 9 -144Z" fill="#275681"/><path d="M12 -159Q43 -171 73 -162" stroke="#ffd343" fill="none"/><circle cx="44" cy="-186" r="4" fill="#ffd343"/><path d="M44 -181V-171M34 -178Q44 -165 54 -178" stroke-width="3" fill="none"/></g>
<path d="${eyes}" fill="none"/><path d="${mouth}" stroke-width="2" fill="#f45641"/>
${status
  ? `<g transform="translate(127 -179) rotate(12)" class="drift">${status === 500
    ? p('M0 0Q-18 26 0 28Q18 26 0 0', '#69dbe9')
    : p('M-9 1C-8-16 21-13 15 4Q14 8 3 15V20M3 30V31', 'none', 'stroke-width="8" stroke="#102d4b"')}</g>`
  : ''}
<g fill="#ff947b" stroke="none"><ellipse cx="18" cy="-109" rx="7" ry="4"/><ellipse cx="84" cy="-110" rx="7" ry="4"/></g></g>
<g transform="translate(92 -53)"><g id="wheel">${rep(6, i => `<path d="M0 -45V45" transform="rotate(${30 * i})" stroke-width="7"/>`)}<circle r="32" fill="none" stroke-width="12"/><circle r="32" fill="none" stroke="#ffbd37" stroke-width="6"/><circle r="9" fill="#ffd56d"/></g></g>
<path d="M-135 -51Q-45 -36 143 -81L103 -3Q-18 13 -104 0Z" fill="${wood}"/>
<path d="M-135 -51Q-45 -36 143 -81L136 -65Q-9 -28 -129 -37Z" fill="#ffca5b"/><path d="M-119 -25Q-5 -16 122 -48" stroke="#ff9949" fill="none"/>
${rep(3, i => circle(-69 + i * 44, -20 - i * 3, 8, '#b6f8ff'))}</g>`
  const anchor = W * (m ? 0.452 : 0.406)
  const scale = m
    ? Math.min(W / 677, 0.74)
    : k * 0.955
  const boatY = 797
  const wake = rep(37, i => oval(-148 + i * 7, n(-2, 14), n(4, 35), n(1, 5), '#edfff3', 'opacity=".83"'))
  a += '<g id="pool" pointer-events="none"></g>'
  a += layer(-83, -60, rep(W / 14, () => oval(n(0, W + 70), n(758, 926), n(3, 28), n(0.55, 2.35), '#fffdea', `opacity="${n(0.18, 0.57)}"`)) + rep(14, () => star(n(0, W), n(691, 895), n(0.3, 1.05))))
  a += layer(-48, W * 0.087, g(anchor, boatY, scale, `<g id="move">${oval(-54, 8, 175, 15, '#07657d55')}${btn('yacht', '横向拖动小船，或按下扬帆', `<g class="floaty"><g id="hull">${boat}${oval(0, -64, 83, 88, 'transparent')}</g></g>`)}<g id="wake" pointer-events="none">${wake}${rep(21, () => circle(n(88, 157), n(-24, 6), n(2, 6), '#eaffff'))}</g></g>`))
  const plant = color('#086155', '#0b2241')
  const leaf = color('#36b653', '#135565')
  const hi = color('#b6e736', '#518999')
  function fern(x, y, s, q) {
    return g(x, y, s, rep(11, i => `<g transform="rotate(${-88 + i * 16}) scale(${n(0.56, 1.25)})"><path d="M0 0Q-70 -87 0 -191Q-4 -135 14 -105L5 -101L17 -99Q39 -39 0 0" fill="${[plant, leaf, plant, hi][i % 4]}"/><path d="M0 0Q-30 -90 0 -191Q-70 -87 0 0Z" fill="${plant}" opacity=".57"/></g>`), `transform-origin="0 0" style="rotate:${q}deg"`)
  }
  function flora(x, y, s, c) {
    return g(x, y, s, `<path d="M0 0Q-22 -52 -66 -116M-22 -47Q1 -83 25 -96" stroke="${plant}" stroke-width="4" fill="none"/>${rep(9, i => g(i < 5
      ? -61 + i * 7
      : 18 - (i - 5) * 11, i < 5
      ? -122 + i * 10
      : -98 + (i - 5) * 10, n(0.6, 1), rep(5, j => `<ellipse cy="-7" rx="5" ry="8" fill="${c}" transform="rotate(${j * 72})"/>`) + circle(0, 0, 4, '#ffc543')))}`)
  }
  {
    a += layer(-114, 101, g(W - 25, 816, k, `<g opacity=".92">${rep(17, i => oval(-136 - i * 22, 24 + Math.sin(i * 0.25) * 24, n(2, 19), n(0.7, 2.2), iv))}</g>`))
    a += layer(-139, -139, `<g class="swell" style="animation-delay:-3s">${surf(857, 55, sea[2], 5)}${surf(916, 51, sea[3], 3)}</g>${rep(32, () => oval(n(0, W + 120), n(875, 920), n(3, 45), n(1, 3), '#57e1e6'))}`)
    const needles = color('#095b5d', '#112e50')
    const sprigs = color('#10806a', '#17415e')
    a += layer(-84, -116, g(-27, 780, k * 0.88, rep(6, i => pine(i * 21, 30, 3.2 - i * 0.51, i % 2
      ? needles
      : sprigs)) + p('M-30 -142Q32 -124 64 -37Q117 -20 121 59L39 111H-40Z', sprigs)))
    a += layer(-228, -182, fern(-39 * k, 815, k * 0.83, 0) + fern(86 * k, 926, k, 0) + g(70 * k, 854, k, rep(6, j => `<ellipse cy="-32" rx="25" ry="40" fill="${j % 2
      ? '#ff6543'
      : '#ff8351'}" transform="rotate(${j * 60})"/>`) + p('M0 0Q12 -32 52 -43', 'none', 'stroke="#ffcb2f" stroke-width="6"') + circle(52, -43, 7, '#fff77d')))
    const front = `<path d="M0 0Q-97 -33 -165 0L-299 48H70V-90Z" fill="${needles}"/>
${rep(6, (i) => {
  const x = -i * 28
  const y = 7 + (i < 2
    ? 0
    : i * 3)
  const s = [2.6, 1.92, 1.2, 1.56, 0.91, 0.65][i]
  return pine(x, y, s, i % 2
    ? sprigs
    : needles)
})}
${fern(-41, 39, 0.82, 0)}${fern(-152, 57, 0.70, 0)}${flora(-75, 32, 0.87, '#ff7444')}`
    a += layer(-247, 197, g(W + 14 * k, 886, m
      ? k * 0.94
      : k * 0.96, front))
  }
  const end = 900 + depth
  const shimmer = rep(14, (i) => {
    const x = (i + 0.35) * W / 13
    const y = 956 - 23 * Math.sin((x + 220) * Math.PI / 262)
    return p(`M${pt(x, y + 3)}l${pt(n(10, 75), 0)}l-54 192h-89Z`, 'url(#reefSun)', 'opacity=".55"')
      + oval(x - 2, y + 9, n(4, 21), 1.7, '#c5fff0a6')
      + oval(x - 22, y + 16, n(6, 29), 1.2, '#daffff6b')
  })
  a += layer(-190, 0, surf(955, 47, 'url(#dive)', 4) + shimmer)
  a += layer(-109, -26, rep(t ? 14 : 34, () => g(n(0, W), n(1005, end + 12), 1, `<circle class="ups" r="${n(1, 5)}" fill="#ffffff22" stroke="#fff9" style="animation-delay:-${n(0, 6)}s"/>`)))
  const svg = `<svg class="vista" viewBox="0 0 ${W} ${end}" preserveAspectRatio="none"><style>#scene .vista{${day}}.night #scene .vista{${night}}</style><defs>${defs}<g id="bud"><path d="M-12-6L-36-8Q-53-8-42-24L-31-39Q-42-39-34-52L-8-85Q0-94 8-85L34-52Q41-41 31-39L43-24Q54-8 36-8H12V4H-12Z" fill="#57e391" stroke="#17324b" stroke-width="4.7"/><path d="M-22-51L-5-74" fill="none" stroke="#cbffb3" stroke-width="5"/><circle cx="-14" cy="-35" r="3.7" fill="#17324b" stroke="#17324b" stroke-width="0"/><circle cx="14" cy="-35" r="3.7" fill="#17324b" stroke="#17324b" stroke-width="0"/><path d="M-5-30Q0-23 5-30" fill="none" stroke="#17324b" stroke-width="3.6"/><circle cx="-25" cy="-27" r="4.5" fill="#ffa590" stroke="#17324b" stroke-width="0"/><circle cx="25" cy="-27" r="4.5" fill="#ffa590" stroke="#17324b" stroke-width="0"/></g><g id="fish"><path d="M-30 0Q-4-37 28-8L43-19Q51 0 43 19L28 8Q-4 37-30 0Z" fill="#ff915b" stroke="#17324b" stroke-width="3.4"/><path d="M-7-15Q-16-2-7 15M12-14Q5-2 12 14" fill="none" stroke="#fffef5" stroke-width="6"/><circle cx="-18" cy="-2" r="3" fill="#17324b" stroke="#17324b" stroke-width="0"/></g><g id="sparkle"><path d="M-7-29Q0-45 7-29L14-14 31-12Q46-10 34 3L22 15 25 32Q25 43 13 36L0 29-15 37Q-28 43-25 28L-22 15-34 3Q-46-10-31-12L-14-14Z" fill="#ffdb49" stroke="#17324b" stroke-width="4"/><path d="M-4-17L0-24" fill="none" stroke="#fffef5" stroke-width="4"/></g></defs>${a}</svg>`
  return {
    svg,
    anchor,
    scale,
  }
}
