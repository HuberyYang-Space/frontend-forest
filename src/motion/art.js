// 仅接收布局数值，图形和文案全部来自内置矢量素材。
export function coralScene({ W, H, M, unit, screenWidth }) {
  const part = (name, art) => `<g class="${name}">${art}</g>`
  const ink = '#17324b'
  const pair = (day, night) => part('dayPart', day) + part('nightPart', night)
  const white = '#fffef5'
  const gold = '#ffdb49'
  const mint = '#57e391'
  const red = '#ff6554'
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const path = (d, f = 'none', w = 4, c = ink) =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
  const dot = (x, y, r, f, w = 0, c = ink) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
  const box = (x, y, w, h, r, f, b = 4) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${ink}" stroke-width="${
      b
    }"/>`
  const g = (x, y, s, content, a = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${content}</g>`
  const use = (id, x, y, s = 1, a = 0) => g(x, y, s, `<use href="#${id}"/>`, a)
  const def = (id, content) => `<g id="${id}">${content}</g>`
  const layer = (dx, dy, content) => `<g data-move="${dx},${dy}">${content}</g>`
  const grad = (id, ...colors) =>
    `<linearGradient id="${id}" x2="0" y2="${id === 'sky'
      ? 0.6
      : 1}">${colors
      .map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`)
      .join('')}</linearGradient>`
  const sparkle = path('M0-24Q4-4 19 0Q4 4 0 24Q-4 4-19 0Q-4-4 0-24Z', gold, 3.5)
  const cloud
    = path(
      'M-126 0Q-152 0-146-22Q-141-41-113-39Q-110-84-60-77C-30-172 71-130 73-72Q121-79 121-32Q158-33 156-13Q156 0 131 0Z',
      '#fffdf0',
      0,
    ) + path('M-120 14h57m180 0H46', 'none', 9, '#fffdf0')
  const mascot
    = path(
      'M-12-6L-36-8Q-53-8-42-24L-31-39Q-42-39-34-52L-8-85Q0-94 8-85L34-52Q41-41 31-39L43-24Q54-8 36-8H12V4H-12Z',
      mint,
      4.7,
    )
    + path('M-22-51L-5-74', 'none', 5, '#cbffb3')
    + dot(-14, -35, 3.7, ink)
    + dot(14, -35, 3.7, ink)
    + path('M-5-30Q0-23 5-30', 'none', 3.6)
    + dot(-25, -27, 4.5, '#ffa590')
    + dot(25, -27, 4.5, '#ffa590')
  const tree
    = box(-8, -33, 16, 37, 4, '#b37048')
      + path(
        'M0-164Q-4-164-28-121Q-34-109-19-108L-43-73Q-50-60-31-61L-52-32Q-62-15-34-15H33Q61-15 52-32L31-61Q49-59 42-72L19-108Q34-108 28-121Q5-164 0-164Z',
        'var(--fir)',
      )
      + path(
        'M0-161L-26-117Q-28-110-12-111L-38-70Q-41-65-19-66L-48-25Q-50-17-20-17L7-58 0-59 13-107 7-106Z',
        'var(--tip)',
        0,
      )
      + path('M-19-108Q-2-103 10-108M-31-61Q-17-57 12-60')
      + path('M-17-119l10-17M-28-73l11-18M-38-29l13-18', 'none', 5, '#ebffa5')
  const bird = path('M-22-6Q-6-7 0 7Q8-6 22-6', 'none', 4)
  const leaf
    = path('M0 0Q-147-8-162-117Q-65-120 0 0Z', 'var(--leaf)')
      + path('M-147-108L-10-6M-70-52L-83-95M-102-74l-37-3')
  const sprig = use('leaf', 0, 0, 0.75, -7) + use('leaf', 0, 0, 1, 30) + use('leaf', 0, 0, 0.8, 61)
  const bubble = dot(0, 0, 17, '#c2fbff55', 2.5, '#dbfffb') + path('M-10-5l5-5', 'none', 4, 'white')
  const fish
    = path('M-30 0Q-4-37 28-8L43-19Q51 0 43 19L28 8Q-4 37-30 0Z', '#ff915b', 3.4)
      + path('M-7-15Q-16-2-7 15M12-14Q5-2 12 14', 'none', 6, white)
      + dot(-18, -2, 3, ink)
  const palmLeaf
    = path('M0 0C49-88 141-63 159 0Q134-11 111-11L100-27 97-11 74-12 59-25 58-12Q40-15 0 0Z', '#41dc88', 4)
      + path('M8-7Q63-40 118-24', 'none', 6, '#1cab83')
  const palm
    = path('M-25 6Q35-126-10-248L7-254Q72-90 22 7Z', '#ea9659', 5)
      + path('M-9-29l30 8M2-77l32 10M7-130l28 5M2-175l24 1')
      + g(0, -244, 1, palmLeaf, -29)
      + g(0, -244, '-1 1', palmLeaf, -17)
      + g(0, -244, '-1 1', palmLeaf, -67)
      + g(0, -244, 1, palmLeaf, 29)
      + g(0, -244, 0.83, palmLeaf, 73)
      + dot(-11, -230, 15, '#b47046', 4)
      + dot(11, -230, 13, '#db8c49', 4)
  const lighthouse
    = path('M-68 0L-38-203H38L68 0Z', white, 5)
      + path('M-59-59L-52-107 46-148 54-100ZM-46-153L-39-202H38L40-190Z', red)
      + box(-17, -49, 34, 55, 15, ink)
      + box(-7, -165, 14, 27, 6, '#66e4ff')
      + box(-31, -272, 62, 70, 7, '#ffc938', 5)
      + path('M-21-257v29M4-257v29', 'none', 9, '#fff68a')
      + box(-52, -213, 104, 14, 4, '#596da8', 4)
      + path('M-48-268L-5-304H5L48-268Z', red, 5)
      + path('M0-304v-36M-48-216v-17h96v17')
      + path('M0-340l50 7-11 9 11 10-50-5Z', gold, 3.5)
  const submarine
    = path('M96-23l44-19v88l-44-18Z', '#ff8058', 5)
      + box(-15, -103, 20, 64, 7, gold, 5)
      + box(-43, -111, 47, 22, 7, gold, 5)
      + box(-47, -75, 101, 60, 16, '#ffac42', 5)
      + box(-125, -57, 235, 129, 64, '#ffa62d', 6)
      + path('M-115 22Q-131-38-62-52H58Q99-43 105 6Q96 43 50 44H-62Q-96 44-115 22Z', gold, 0)
      + path('M-97-20Q-84-38-64-38M56-36l13 4', 'none', 8, white)
      + dot(-10, 6, 56, '#fd8562', 5)
      + dot(-10, 6, 46, '#75e6ff', 5)
      + part('pilot', use('bud', -10, 34, 0.77))
      + dot(73, 4, 14, '#91ecfb', 5)
      + dot(-91, 4, 9, white, 4)
      + path('M51 29h28M51 39h28', 'none', 5)
      + path('M-42-7q7-15 20-18', 'none', 5, '#fff')
  function coral(x, y, s, flip) {
    const plant
      = 'M0 8Q-9-57 0-140M-1-38Q-67-46-64-103M-3-73Q51-75 56-139M-42-55L-43-145M31-88Q86-90 91-113M49-107L36-160'
    return g(
      x,
      y,
      `${flip
        ? -s
        : s} ${s}`,
      path(plant, 'none', 30)
      + path(plant, 'none', 22, '#ff7c80')
      + path('M-44-140v36M37-157l7 24M1-128v28', 'none', 6, '#ffd6a7'),
    )
  }
  const pink = '#ff8a99'
  const line = (d, w = 4, c = ink) => path(d, 'none', w, c)
  const ellipse = (x, y, a, b, color, stroke = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${color}" stroke="${ink}" stroke-width="${stroke}"/>`
  const face = (x, y, s = 1) =>
    g(
      x,
      y,
      s,
      ellipse(-29, 7, 8, 5, '#ff9296')
      + ellipse(29, 7, 8, 5, '#ff9296')
      + part(
        'eyes',
        [-18, 18].map(u => ellipse(u, 0, 4.6, 7.3, ink) + dot(u - 1, -3, 1.6, white)).join(''),
      )
      + line('M-6 5Q0 14 6 5', 3.8),
    )
  const star = (color = gold) =>
    path(
      'M-7-29Q0-45 7-29L14-14 31-12Q46-10 34 3L22 15 25 32Q25 43 13 36L0 29-15 37Q-28 43-25 28L-22 15-34 3Q-46-10-31-12L-14-14Z',
      color,
      4,
    ) + line('M-4-17L0-24', 4, white)
  const crown
    = path('M-30 8L-36-23-13-9 0-33 13-9 36-23 30 8Z', gold, 4)
      + box(-30, 4, 60, 11, 5, '#ffa651')
      + dot(0, -6, 5, pink, 2)
  const defs
    = `<defs>${grad('sky', 'var(--sky1)', 'var(--sky2)', 'var(--sky3)')}${grad(
      'deep',
      'var(--deep1)',
      'var(--deep2)',
      'var(--deep3)',
    )}${grad('sea', 'var(--sea1)', 'var(--sea2)')}${grad('sun', '#fffba4', '#ffd343', '#ffab43')}${grad(
      'beam',
      '#ffffff36',
      '#ffffff00',
    )}${grad('jewel', '#fffced', '#8af8ff', '#a49cfa')}${grad('light', '#ffffeb', '#ffdf69')}${grad(
      'sail',
      '#fff',
      '#ffead0',
    )}${grad(
      'whale',
      '#91eaff',
      '#55a6fb',
      '#7f79f7',
    )}${grad('swell', 'var(--crest)', 'var(--trough)')}${grad('mist', 'var(--mist1)', 'var(--mist2)')}<linearGradient id="fan"><stop stop-color="#ffe764" stop-opacity="0"/><stop offset="1" stop-color="#fffcd2" stop-opacity=".96"/></linearGradient>`
    + `<radialGradient id="glow"><stop stop-color="#ffed8c" stop-opacity="0.94"/><stop offset=".45" stop-color="#ffcd56" stop-opacity=".31"/><stop offset="1" stop-color="#ffce70" stop-opacity="0"/></radialGradient>${def(
      'bud',
      mascot,
    )}${def('leaf', leaf)}${def('pine', tree)}${def('sprig', sprig)}${def('fish', fish)}${def(
      'spark',
      sparkle,
    )}${def('sparkle', star())}${def('crown', crown)}${def('bubble', bubble)}${def(
      'happywhale',
      whaleArt(),
    )}${def('cloud', cloud)}${def('bird', bird)}</defs>`
  let seq = 0
  let seed = 2765
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const size = H / (M ? 1410 : 900)
  const wide = Math.min(1, size + 0.08)
  const tablet = M && H < 1320 && screenWidth >= 500
  const toy = (key, title, x, y, scale, body, w, h, tilt = 0, still = false) => {
    seq++
    const min = 44 / unit / scale
    const a = Math.max(w, min)
    const b = Math.max(h, min)
    const plate = `<rect class="tap" width="${a}" height="${b}" x="${-a / 2}" y="${-b / 2}" rx="${Math.min(a, b) * 0.32}"/>`
    return g(
      x,
      y,
      scale,
      `<g class="piece" data-piece="${key}"><g class="float ${still ? 'anchored' : ''}" style="--beat:${3.7 + (seq % 6) * 0.53}s;--start:-${seq * 0.66}s">
   <g class="turn"><g class="toy" role="button" tabindex="0" aria-label="${title}" data-toy="${key}">
    ${key === 'sun'
      ? '<title></title>'
      : ''}${plate}${part('halo', dot(0, 0, 130, 'url(#glow)'))}<g class="pose"><g class="squash">${body}</g></g>
   </g></g></g></g>`,
      tilt,
    )
  }
  const sun = part(
    'sun',
    dot(0, 0, 120, 'url(#glow)')
    + part(
      'rays',
      rep(12, i => g(0, 0, 1, line('M0-82v-17', 15, ink) + line('M0-82v-17', 7, gold), i * 30)),
    )
    + dot(0, 0, 65, 'url(#sun)', 5)
    + line('M-42-26Q-33-43-16-46', 7, white)
    + face(0, 2, 1.28),
  )
  const moon = part(
    'moonface',
    dot(0, 0, 129, 'url(#glow)')
    + path('M18-74C-44-81-90-16-61 40Q-12 115 66 32C-4 63-44-16 18-74Z', 'url(#sun)', 5)
    + dot(-44, -8, 8, '#f5ad5c')
    + dot(-26, 47, 5, '#f5ad5c')
    + line('M-44 11q7 11 15 0m2 13q6 6 11-1')
    + use('sparkle', 41, -26, 0.75, 14)
    + use('spark', 82, -4, 0.5),
  )
  const happyCloud
    = path(
      'M-84 42Q-137 37-130-4Q-126-35-94-36Q-80-72-44-61C-14-113 61-92 63-41Q105-43 108-9Q147 19 102 43Z',
      '#c7e5ff',
      5,
    )
    + path(
      'M-84 26Q-134 17-126-9Q-118-35-91-33Q-77-68-44-57C-14-108 57-88 61-38Q100-42 106-7Q136 22 93 28Z',
      white,
      0,
    )
    + line('M-26-54q25-30 53-6', 8, '#e4f8ff')
    + face(0, -4, 1.23)
  const rainbow = part(
    'rainbow',
    [
      '#ff6a72',
      '#ffb542',
      '#ffe25f',
      '#4ae0ac',
      '#79beff',
      '#bc9aff',
    ]
      .map((c, i) =>
        line(`M${-144 + i * 11} 0A${144 - i * 11} ${144 - i * 11} 0 0 1 ${144 - i * 11} 0`, 12, c),
      )
      .join(''),
  )
  const balloon
    = path('M-23 61L-17 94H17L23 61M-8 61L-4 92H4L9 61', '#e66f47')
      + box(-25, 79, 50, 30, 8, '#ffb245')
      + box(-29, 78, 58, 10, 5, gold, 3)
      + path('M-29 55Q-100-10-59-78Q-33-118 20-105C79-94 100-18 29 55Z', '#ff705f', 5)
      + path('M-17 55Q-78-60-6-106Q-13-6 0 55Z', white, 3.5)
      + path('M16 55Q74-51 7-105Q19-9 0 55Z', gold, 3.5)
      + box(-30, 49, 60, 13, 6, '#fc914e')
      + line('M-60-38q0-25 20-40', 7, '#fff7cd')
      + path('M-73-34Q-44 6 0-20Q32 9 74-31', 'none', 3)
      + dot(0, -15, 28, '#fff3bd', 4)
      + use('bud', 0, 3, 0.44)
      + line('M0-104v-17', 5)
      + path('M0-112Q-34-102-34-134Q-5-141 0-112Q3-142 36-136Q33-101 0-112Z', mint)
  const lantern
    = dot(0, 0, 151, 'url(#glow)')
      + line('M-19-71Q-20-125 19-84V-72', 7)
      + box(-33, -78, 66, 16, 5, '#a688ff')
      + path('M-29-63C-82-30-61 32-25 55H25Q83-8 29-63Z', 'url(#sun)', 5)
      + path('M-4-63Q-40-18-9 55H9Q40-23 4-63Z', '#fff3b4', 3)
      + line('M-44-35Q0-48 44-35M-45 22Q-4 34 46 22', 2, '#f68a41')
      + box(-31, 48, 62, 14, 5, '#f3696a')
      + part('tassel', line('M0 62V89m-10 19l10-30 10 30Z', 7) + path('M-12 106L0 83l12 23Z', red, 3))
      + use('sparkle', 0, -5, 0.68, 7)
  const gull
    = path('M-34 3Q-90-50-139-17Q-94-13-61 36Q-24 65 37 28Q91-31 143-13Q101-58 34-16Q5-38-34 3Z', white, 5)
      + path('M-14 16Q1 0 23 12L4 29Z', gold, 4)
      + dot(-15, 1, 4, ink)
      + dot(16, -4, 4, ink)
      + line('M-38 30Q-5 55 37 18M-32 36l-35 25', 11, red)
  const ship
    = line('M0 39V-121m-55 155V-78', 6)
      + path('M-8-105Q-40-38-78 17H-8Z', 'var(--sail)', 5)
      + path('M8-94L69 13H8Z', 'var(--canvas)', 5)
      + path('M-6-115Q-23-131-51-114L-37-107-48-92Q-16-109-3-98Z', gold)
      + path('M-97 16Q0 35 105 9L68 72H-67Z', 'var(--hull)', 5)
      + path('M-87 31Q0 54 91 28L83 41Q0 65-79 47Z', gold, 3)
      + rep(3, i => dot(-42 + i * 44, 58, 6, white, 3))
      + g(-32, -8, 0.42, pair(mascot, use('sparkle', 0, -31, 0.85)), -5)
      + line('M-102 79h179M-59 92h106', 7, '#ebfffa')
  const claw = path('M-16 25Q-44-2-15-30L-5-8 14-30Q37 3 7 25Z', '#ff745f', 5)
  const crab
    = part('arms', line('M-42 13L-69-1M42 12L68-1', 8) + g(-78, -18, 1, claw, -26) + g(78, -18, 1, claw, 26))
      + line('M-38 19l-23 17m18-9-2 19m83-27 23 17M43 27l2 19', 9)
      + ellipse(0, 5, 57, 37, '#ff735b', 5)
      + [-1, 1].map(k => dot(k * 25, -26, 15, white, 4) + dot(k * 23, -25, 7, ink)).join('')
      + line('M-8 9q9 10 16 0')
      + ellipse(-28, 10, 8, 5, '#ffa491')
      + ellipse(28, 10, 8, 5, '#ffa491')
      + part(
        'shades',
        path('M-43-31H43L40-15Q20 0 9-16L5-24H-5L-9-16Q-24-1-40-15Z', ink)
        + line('M-31-20l7-7m44 8 7-7', 4, white),
      )
  function whaleArt() {
    return (
      part('fluke', path('M64 10Q83-3 78-35Q104-33 112-11Q127-34 154-24Q145 16 91 30Z', '#6396ff', 5))
      + path('M-119 8Q-134-51-66-75Q4-94 43-28Q58 3 93 0C91 67-85 109-119 8Z', 'url(#whale)', 5)
      + path('M-115 7Q-65 44 46 35Q-65 104-115 7Z', '#ecfbff', 2)
      + line('M-87-45q10-13 32-14', 8, '#e3f9ff')
      + dot(-70, -6, 6, ink)
      + dot(-68, -8, 2, white)
      + ellipse(-55, 5, 10, 5, pink)
      + path('M-4 5Q20 14 30 42Q-9 52-20 18', '#668df4')
      + line('M-112 10q12 8 21-2')
    )
  }
  const whale = whaleArt()
  const octopus
    = part(
      'arms',
      rep(5, i =>
        g(
          -65 + i * 32,
          22,
          1,
          line('M0 0q-27 48 15 26', 22) + line('M0 0q-27 48 15 26', 13, '#d18ffa'),
          (i - 2) * -23,
        )),
    )
    + ellipse(0, -10, 82, 67, '#c29aff', 5)
    + ellipse(-34, -44, 17, 9, '#e3c8ff')
    + face(0, 0, 1.34)
    + g(
      -4,
      -64,
      1,
      path('M-57 13L-74-17Q-53-11-32-31Q0-54 32-31Q53-11 74-17L57 13Z', ink)
      + line('M-55 4h110', 5, gold)
      + use('sparkle', 0, -16, 0.46),
    )
  const bottle = g(
    0,
    0,
    1,
    box(-20, -95, 40, 38, 5, '#de9352')
    + path('M-23-75H23V-32Q53-26 53 0V64Q53 81 38 81H-38Q-53 81-53 64V0Q-53-24-23-32Z', '#78f7e9', 5)
    + box(-33, -73, 66, 17, 6, '#cffff7')
    + path('M-31-4h61v67h-61Z', '#ffecac')
    + line('M-12 25l26 21m-26 0 26-21', 8, red)
    + line('M-40 8V43M5-40h8', 7, white)
    + use('spark', 47, -12, 0.82),
    28,
  )
  const puffer
    = rep(12, i => g(0, 0, 1, path('M-10-48L0-66 10-48Z', gold, 4), i * 30))
      + dot(0, 0, 53, gold, 5)
      + path('M-47 19Q0 2 47 19Q5 80-47 19Z', '#fff5ce', 0)
      + face(0, -3, 1.08)
      + ellipse(0, 4, 9, 8, '#fe8372', 3)
      + dot(-21, -32, 6, white)
      + dot(-8, -35, 3, white)
  const jelly
    = part(
      'tendrils',
      rep(4, i =>
        g(-42 + i * 28, 16, 1, line('M0 0q-17 18 1 32t0 27', 15) + line('M0 0q-17 18 1 32t0 27', 8, pink))),
    )
    + path('M-76 8Q-72-65 0-66Q70-65 76 8Q70 35 39 16Q20 40 0 17Q-22 41-40 17Q-69 35-76 8Z', '#ff9edb', 5)
    + line('M-48-24Q-38-46-14-46', 7, white)
    + face(0, -12, 1.24)
  const shell
    = part(
      'valve',
      path('M-9 31Q-128 1-74-44Q-64-85-28-72Q0-98 28-72Q64-81 74-44Q128 1 9 31Z', '#ffafd0', 5)
      + line('M0 26V-78M-22 26L-70-43M22 26L70-43M-12 25L-33-71M12 25L33-71', 3.6, '#db639d'),
    )
    + ellipse(0, 23, 81, 32, '#ff87a7', 5)
    + part('pearl', dot(0, 5, 34, 'url(#jewel)', 5) + dot(-9, -8, 9, white))
    + path('M-81 21Q0 53 81 21Q67 72 0 65Q-67 72-81 21Z', '#ffb7c6', 5)
    + line('M-51 39l8 11m17-8 5 11m23-9v12m26-14-5 10m28-15-8 12', 4, '#e06a88')
  const chest
    = box(-91, -22, 182, 91, 9, '#ad5955', 6)
      + line('M-84 26H87M-82 50H85', 4, '#753852')
      + part(
        'lid',
        path('M-92 0V-40Q-92-79-52-79H52Q92-79 92-40V0Z', '#ec8657', 6)
        + line('M-78-37H81', 5, '#b85644')
        + box(-70, -79, 18, 77, 4, gold)
        + box(52, -79, 18, 77, 4, gold)
        + box(-101, -11, 202, 23, 6, '#ffda56', 5),
      )
      + part(
        'loot',
        rep(5, i => dot(-58 + i * 28, -12 - (i % 2) * 12, 18, gold, 4))
        + path('M-25-43L-13-56H13L25-43L0-14Z', 'url(#jewel)', 4)
        + line('M-21-42H19M-6-51L-11-43L-1-20', 2.6, white),
      )
      + box(-94, 56, 188, 17, 4, gold)
      + box(-24, -8, 48, 39, 6, gold, 5)
      + dot(0, 7, 7, ink)
      + line('M0 11v10', 7)
  const starfish = star('#ff9463') + face(0, 4, 0.5) + dot(-13, 23, 2, white) + dot(15, 25, 2, white)
  const cloudline
    = use('cloud', W * 0.03, H * 0.322, M ? 0.63 : 1.2)
      + use('cloud', W * 0.977, H * 0.228, M ? 0.58 : 1.14)
      + use('cloud', W * 0.213, H * 0.134, 0.33)
      + use('cloud', W * 0.782, H * 0.366, 0.49)
  const field = rep(M ? 38 : 90, () => dot(W * rand(), H * rand() * 0.56, rand() * 2 + 0.4, '#fffbee'))
  const stars = rep(12, i =>
    part(`twinkle s${i % 3}`, use('spark', W * rand(), H * 0.5 * rand(), 0.18 + rand() * 0.34)))
  const hill = (base, amp, color, phase) => {
    const crest = x =>
      base
      - amp * (Math.cos(x * 15 + phase) * 0.38 + Math.sin(x * 32 + phase) * 0.13 + Math.abs(x - 0.5) * 1.9)
    const woods = rep(M ? 29 : 69, () => {
      const u = rand()
      const x = W * u
      const y = crest(u)
      const h = (0.28 + rand() * 0.6) * H * 0.036 * (0.8 + Math.cos(u * 36) * 0.38)
      return (
        ` M${
          x
        } ${
          y - h
        }l${
          [
            0.31 * h,
            0.63 * h,
            -0.15 * h,
            0,
            0.31 * h,
            0.56 * h,
            -0.94 * h,
            0,
            0.31 * h,
            -0.56 * h,
            -0.15 * h,
            0,
          ].join(' ')
        }Z`
      )
    })
    return path(
      `M-2 ${H}${rep(110, i => ` L${(W * i) / 108} ${crest(i / 108)}`)}V${H}Z${woods}`,
      color,
      0,
    )
  }
  const shoal = (x, y, s) =>
    rep(5, i =>
      use('fish', x + i * s * 55, y + s * Math.sin(i * 5) * 21, s * (0.42 + rand() * 0.46), i * 3 - 12))
  const tide = (y, a, color, c, b, offset = 0) => {
    const level = x => y + a * (0.64 * Math.sin(x * Math.PI * 5 + offset) + 0.24 * Math.cos(x * 27))
    return path(
      `M-6 ${
        y + H * 1.3
      }${rep(112, i => ` L${((i - 1) * W) / 109} ${level((i - 1) / 109)}`)
      }v${
        H * 1.3
      }Z`,
      color,
      b,
      c,
    )
  }
  const bank = 0.604 * H
  const cut = H * 0.835
  const horizon
    = layer(0, 0.19, hill(bank - 0.064 * H, H * 0.062, 'var(--peak)', 1))
      + layer(0, 0.115, hill(bank - 0.014 * H, H * 0.034, 'var(--hill)', 5))
  const sky
    = box(-2, -4, W + 4, H + 8, 0, 'url(#sky)', 0)
      + part('dusk', box(0, 0, W, H * 0.61, 0, 'url(#mist)', 0))
      + layer(
        0,
        0.38,
        part(
          'starlight',
          field
          + stars
          + g(
            W * 0.429,
            H * 0.077,
            M ? 0.49 : 0.72,
            `<path class="starpath" d="M-84 28L-43-6 -13 8 26-30 71-16 119-41" stroke="#ffedac" stroke-dasharray="420" stroke-width="2" fill="none"/>${
              [
                [-84, 28],
                [-43, -6],
                [-13, 8],
                [26, -30],
                [71, -16],
                [119, -41],
              ]
                .map(([x, y], i) => dot(x, y, i % 2
                  ? 4
                  : 3, '#fff7bc'))
                .join('')}`,
          ),
        ),
      )
      + g(
        W * 0.633,
        H * 0.092,
        M ? 0.44 : 0.78,
        part('shooting', path('M0 0L202-87 6 7Z', 'url(#fan)', 0) + use('spark', 0, 0, 0.57)),
      )
      + layer(62, 0.29, part('cirrus', cloudline))
  const birds = layer(
    -48,
    0.23,
    part(
      'flock',
      rep(3, i =>
        use(
          'bird',
          W * (0.646 + 0.027 * i),
          H * (0.446 + Math.sin(i * 4) * 0.018),
          0.43 + i * 0.085,
          -5 + i * 6,
        )),
    ),
  )
  const skyFriends
    = layer(
      -35,
      0.31,
      toy(
        'sun',
        '切换白天与星夜',
        W * (M ? 0.83 : 0.785),
        H * (M ? 0.083 : 0.14),
        M ? 0.65 : 0.79,
        part('suntrail', g(0, 42, 1, dot(0, 0, 126, 'url(#glow)') + use('spark', 0, 0, 1.1))) + sun + moon,
        173,
        170,
      ),
    )
    + layer(
      35,
      0.24,
      g(W * (M ? 0.147 : 0.106), H * (M ? 0.113 : 0.182), M ? 0.63 : 0.89, rainbow)
      + toy(
        'cloud',
        '让云朵下雨',
        W * (M ? 0.147 : 0.106),
        H * (M ? 0.084 : 0.157),
        M ? 0.54 : 0.686,
        happyCloud,
        260,
        130,
      ),
    )
    + layer(
      52,
      0.15,
      toy(
        'balloon',
        '放飞树苗气球',
        W * (tablet
          ? 0.193
          : M ? 0.122 : 0.225),
        H * (tablet
          ? 0.393
          : M ? 0.36 : 0.289),
        tablet
          ? 0.635
          : M ? 0.64 : 0.667,
        pair(balloon, lantern),
        151,
        218,
        -8,
      ),
    )
    + layer(
      -84,
      0.17,
      toy(
        'gull',
        '海鸥翻飞',
        W * (tablet
          ? 0.749
          : M ? 0.87 : 0.737),
        H * (tablet
          ? 0.4
          : M ? 0.336 : 0.352),
        tablet
          ? 0.393
          : M ? 0.406 : 0.409,
        gull,
        241,
        110,
        -7,
      ),
    )
  const islet
    = path(
      'M-237 10Q-212-28-151-33Q-146-68-66-64Q-34-122 53-74Q108-100 125-41Q163-56 229 13Z',
      'var(--grass)',
      5,
    )
    + path('M-227 10Q-162-35-121-12Q-71-50 39-25L151 8Z', 'var(--lime)', 4)
    + use('pine', 185, -22, 0.94)
    + use('pine', 100, -43, 1.08)
    + use('pine', 64, -48, 0.66)
    + use('pine', 138, -16, 0.65)
    + use('pine', -113, -25, 0.68)
    + use('pine', -158, -20, 0.46)
    + g(
      78,
      -32,
      0.82,
      box(-38, -57, 78, 54, 4, '#fff0b4')
      + path('M-49-52L0-95 51-52Z', red)
      + box(-20, -40, 36, 24, 2, 'var(--window)', 4)
      + line('M-2-39v22', 3),
    )
    + path('M-254 16Q-191-33-85-16L200-8 276 22H-250Z', '#ffe58b')
  const towerBody
    = part('beam', path('M-20-74L-691-167V60L-20-60Z', 'url(#fan)', 0) + dot(0, -65, 101, 'url(#glow)'))
      + g(0, 170, 1, lighthouse)
      + part('light', dot(0, -72, 58, 'url(#glow)'))
  const tower = layer(
    0,
    0.05,
    g(
      W * 0.883,
      bank,
      M
        ? 0.68 * wide
        : wide,
      islet + toy('tower', '点亮灯塔', -15, -213, 1, towerBody, 124, 347, 0, true),
    ),
  )
  const sea = layer(
    0,
    0.042,
    box(-5, bank, W + 10, H, 0, 'url(#sea)', 4)
    + part(
      'reflection',
      rep(11, (i) => {
        const length = (17 + i * 6) * (rand() + 0.36)
        return line(
          `M${
            W * 0.877 - length * 0.5 + (rand() - 0.5) * i * 5
          } ${
            bank + i * H * 0.011 + 7
          }h${
            length}`,
          i % 2
            ? 3
            : 5,
          '#ffe795',
        )
      }),
    )
    + part(
      'foam',
      rep(M ? 14 : 33, () =>
        line(
          `M${W * rand()} ${bank + rand() * H * 0.208}h${9 + rand() * 73}`,
          3 + rand() * 5,
          rand() > 0.4
            ? '#fcfff6ad'
            : '#229bcc77',
        )),
    ),
  )
  const boat = layer(
    78,
    0.02,
    toy('ship', '扬帆出海', W * (M ? 0.33 : 0.296), H * 0.649, M
      ? 0.55
      : 0.59 * wide, ship, 186, 182, -4),
  )
  const palms = layer(
    -24,
    -0.018,
    g(
      W * 0.07,
      H * 0.675,
      M
        ? 0.732 * wide
        : wide * 1.01,
      path('M-155-4Q-174-87-112-66Q-62-120-26-53Q26-75 42-43Q91-86 120-30L138-4Z', 'var(--grass)')
      + path('M-119-42q11-13 25-8m136 28q16-21 39-16', 'none', 8, 'var(--lime)')
      + toy('palm', '摇落椰子', 0, -207, 1, g(0, 207, 1, palm, 5), 227, 210, 0, true),
    )
    + path(`M-2 ${H * 0.661}q${0.181 * W} -20 ${W * 0.237} ${H * 0.086}L-4 ${H * 0.79}Z`, '#ffe59d', 5)
    + line(`M-5 ${H * 0.685}q${W * 0.078} -10 ${W * 0.141} 12`, 6, '#fff6be')
    + toy('crab', '招呼小螃蟹', W * 0.145, H * 0.673, M
      ? 0.61
      : 0.65 * wide, crab, 177, 120, 6),
  )
  const front = layer(
    0,
    0.014,
    tide(H * 0.733, H * 0.017, 'url(#swell)', '#f5fffd', 6, 1.6)
    + part(
      'foam',
      rep(12, i =>
        line(`M${(i * W) / 11} ${H * (0.74 + rand() * 0.05)}q23 6 48-2`, 4, '#ffffff72')),
    ),
  )
  const animal = layer(
    -24,
    0.028,
    toy(
      'friend',
      '让小鲸鱼喷水',
      W * (M ? 0.768 : 0.742),
      H * (M ? 0.692 : 0.692),
      M
        ? 0.74
        : 0.76 * wide,
      part(
        'splash',
        path('M-112 47Q-62 29 36 40T105 54Q34 72-45 60T-112 47Z', 'none', 6, white)
        + use('bubble', -65, 14, 0.8)
        + use('bubble', 38, -7, 0.56)
        + use('bubble', 85, 11, 0.79),
      ) + pair(whale, octopus),
      214,
      137,
      4,
    ),
  )
  const water = layer(
    0,
    0,
    tide(cut - 8, H * 0.02, 'url(#deep)', '#196d8b', 5)
    + rep(14, i =>
      path(`M${(i * W) / 11} ${cut}l${rand() * 47 + 11} 0 -304 ${H * 0.81}h-190Z`, 'url(#beam)', 0)),
  )
  const reef = (x, y, s, flip) =>
    g(
      x,
      y,
      flip
        ? `${-s} ${s}`
        : s,
      path(
        'M-32 120L-16-46Q39-109 85-56Q106-37 149-42Q191-42 198 10Q216 4 242 34L277 110Z',
        'var(--reef)',
        5,
      )
      + path('M-13-41Q22-79 59-60T114-43Q128-13 100-4Q36-27-12 31Z', 'var(--rock)', 0)
      + coral(50, -24, 0.43)
      + use('sprig', 50, 46, 0.42)
      + use('sprig', 198, 43, 0.26)
      + ellipse(176, 9, 13, 7, '#18485c')
      + dot(146, -4, 6, '#175877'),
    )
  const ornaments
    = layer(
      -6,
      -0.035,
      reef(0, H * 0.998, M ? 0.59 : wide, false) + reef(W, H * 0.989, M
        ? 0.674
        : wide * 1.12, true),
    )
    + layer(
      0,
      0.12,
      part(
        'bubbles',
        rep(44, () => use('bubble', W * rand(), H * (0.847 + rand() * 0.68), 0.18 + rand() * 0.7)),
      ),
    )
  const surface = layer(0, 0, tide(cut, H * 0.02, '#45d3f510', '#eaffed', 5))
  const pilot = layer(
    W * (M ? 0.195 : 0.161),
    0.37,
    part('searchlight', path(`M${W * 0.495} ${H * 0.755}l-280 98 50-155Z`, 'url(#fan)', 0))
    + toy(
      'sub',
      '让小树发出声呐',
      W * 0.497,
      H * 0.756,
      M
        ? 0.66
        : 0.945 * wide,
      submarine + part('pilotHat', use('crown', -10, -37, 0.59)),
      264,
      174,
      -6,
    ),
  )
  const extras
    = layer(M
      ? -106
      : -52, -0.015, part('drifters', shoal(W * 0.136, H * 0.886, M ? 0.44 : 0.69)))
    + layer(
      45,
      -0.024,
      toy(
        'puff',
        '戳戳河豚',
        W * (M ? 0.342 : 0.278),
        H * 0.914,
        M
          ? 0.78
          : 0.7 * wide,
        puffer,
        132,
        129,
        -10,
      ),
    )
    + layer(
      M
        ? -8
        : -42,
      0.004,
      toy(
        'star',
        '转一转海星',
        W * (M ? 0.817 : 0.854),
        H * 0.914,
        M
          ? 1.26
          : 1.18 * wide,
        starfish,
        78,
        78,
        10,
      ),
    )
    + layer(
      18,
      0.01,
      toy(
        'bottle',
        '读一封海上来信',
        W * (M ? 0.64 : 0.716),
        H * 0.899,
        M
          ? 0.565
          : 0.59 * wide,
        bottle,
        132,
        174,
        9,
      ),
    )
  const below = layer(
    0,
    -0.03,
    coral(M
      ? -18
      : 3, H * 1.268, M ? 0.7 : 1.1)
    + coral(W - 2, H * 1.282, M ? 0.67 : 1.21, true)
    + g(-17, H * 1.49, M ? '-.34 .34' : '-.7 .7', sprig)
    + use('sprig', W + 23, H * 1.5, M ? 0.34 : 0.7),
  )
  const friends = layer(
    0,
    0,
    part(
      'calmCompanion',
      g(
        W * (M ? 0.694 : 0.658),
        H * 1.12,
        M ? 0.79 : 0.95,
        dot(0, 0, 79, '#8beafc77', 4, '#d4ffff')
        + use('bud', 0, 44, 1.12)
        + part('pilotHat', use('crown', 0, -51, 0.7))
        + line('M-61-23Q-52-45-32-55', 7, white),
      ),
    )
    + part('smallschool', shoal(W * (M ? 0.372 : 0.395), H * 1.053, M ? 0.422 : 0.64))
    + toy(
      'shell',
      '打开珍珠贝',
      W * (M ? 0.502 : 0.49),
      H * (M ? 1.155 : 1.128),
      M
        ? 0.56
        : 0.72 * wide,
      shell,
      177,
      150,
      -8,
    )
    + toy(
      'deep',
      '让水母发光',
      W * (M ? 0.904 : 0.849),
      H * (M ? 1.121 : 1.138),
      M
        ? 0.538
        : 0.773 * wide,
      pair(jelly, chest),
      198,
      161,
      5,
    ),
  )
  return `<svg class="vista" viewBox="0 0 ${W} ${
    2 * H
  }" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">${defs}${sky}${horizon}${
    birds
  }${skyFriends}${tower}${sea}${boat}${palms}${front}${animal}${water}${ornaments}${pilot}${surface}${
    extras
  }${below}${friends}</svg>`
}
