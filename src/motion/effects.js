// 同一部件只保留最后一次交互。避免每个雨滴在写入样式后都同步查询动画。
const running = new WeakMap()
function playEffect(el, frames, options) {
  running.get(el)?.cancel()
  const animation = el.animate(frames, options)
  running.set(el, animation)
  return animation
}

export function startVoyage(root, layers, width, scale) {
  const active = new Set()
  const layer = depth => layers.find(([, , y]) => y === depth)[0]
  function ride(el, frames, duration, delay = 0, easing = 'cubic-bezier(.18,.77,.26,1)') {
    const a = el.animate(frames, {
      duration,
      delay,
      easing,
      fill: 'backwards',
    })
    a.pause()
    active.add(a)
    a.onfinish = a.oncancel = () => active.delete(a)
  }
  // 独立位移保留滚动时写入图层的 transform。
  for (const [depth, distance, duration, delay] of [
    [226, 19, 810, 0],
    [159, 26, 840, 40],
    [95, 35, 870, 65],
    [12, 42, 920, 40],
    [-6, 37, 920, 40],
    [-228, 48, 970, 90],
    [-247, 52, 1000, 85],
  ]) {
    ride(layer(depth), {
      translate: [`0 ${distance}px`, '0 0'],
    }, duration, delay)
  }
  ride(layer(244), {
    translate: ['-37px 4px', '0 0'],
  }, 1040, 32)
  ride(layer(126), {
    translate: ['7px 55px', '0 0'],
  }, 1280, 48)
  ride(layer(330), {
    translate: ['0 28px', '0 0'],
    opacity: [0.3, 1],
  }, 850)
  // 船的水平运动留给拖动层，接手时仍然可以沿浪起伏。
  const easing = 'cubic-bezier(.18,.55,.24,1)'
  const offset = [0, 0.65, 1]
  ride(layer(-48), {
    translate: ['0 6px', '0 -7px', '0 0'],
    offset,
  }, 1450, 0, easing)
  const transform = [
    Math.max(-185, -0.18 * width),
    -30,
    0,
  ].map(x => `translateX(${x / scale}px)`)
  ride(root.querySelector('#move'), { transform, offset }, 1450, 0, easing)
  const opacity = [0, 1]
  ride(root.querySelector('header .bar'), {
    opacity,
    translate: ['0 -12px', '0 0'],
  }, 540, 70)
  root.querySelectorAll('#sign b').forEach((el, i) => ride(el, [
    { translate: '0 36px', opacity: 0, scale: '.89' },
    {
      translate: '0 -6px',
      opacity: 1,
      scale: '1.02',
      offset: 0.64,
    },
    { translate: '0 0', opacity: 1, scale: '1' },
  ], 620, 118 + 71 * i, 'cubic-bezier(.25,.7,.26,1)'))
  ride(root.querySelector('#sign p'), {
    opacity,
    translate: ['0 12px', '0 0'],
  }, 510, 410)
  ride(root.querySelector('#enter'), {
    opacity,
    translate: ['0 13px', '0 0'],
    scale: ['.94', '1'],
  }, 500, 525, 'cubic-bezier(.2,.94,.34,1.23)')

  // 冷启动时连续两次 rAF 仍可能早于首次合成。等内容上屏再起播，缺少绘制事件时限时回退。
  let observer
  let hurried = false
  const fallback = setTimeout(play, 180)
  function release() {
    clearTimeout(fallback)
    observer?.disconnect()
    observer = undefined
  }
  function play() {
    release()
    for (const a of active) {
      if (a.playState === 'paused')
        a.play()
    }
  }
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName('first-contentful-paint').length)
        play()
    })
    observer.observe({ type: 'paint', buffered: true })
  }
  return {
    hurry() {
      // 同一次入场只接管一次，避免惯性滚动逐帧重设所有动画的播放速率。
      if (hurried)
        return
      hurried = true
      if (observer)
        play()
      for (const a of active) {
        if (a.playState !== 'idle')
          a.updatePlaybackRate(2.2)
      }
    },
    cancel() {
      release()
      active.forEach(a => a.cancel())
      active.clear()
    },
  }
}

export function animatePart(el, frames, duration, delay = 0) {
  el.style.transformBox = 'fill-box'
  el.style.transformOrigin = 'center'
  return playEffect(el, frames, {
    duration,
    delay,
    easing: 'ease-in-out',
  })
}
const sprites = [
  '<path d="M4 49H55M16 68H42M28 30H48" fill="none" stroke="#fffcdf" stroke-width="8" stroke-linecap="round"/><path d="M52 24L91 49L52 74L62 49Z" stroke="#102e48" fill="#ffe456" stroke-width="5" stroke-linejoin="round"/>',
  '<circle cx="51" cy="48" r="32" fill="#d6fbff" fill-opacity=".7" stroke="#fffef9" stroke-width="6"/><path d="M32 41Q34 30 49 28" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>',
  '<g stroke="#133d47" stroke-width="5" stroke-linejoin="round"><path d="M49 95Q54 63 43 47" stroke-width="7" fill="none"/><path d="M51 66Q4 69 6 22Q49 22 51 66" fill="#7ae868"/><path d="M50 57Q50 11 95 10Q97 53 50 57" fill="#34db90"/></g>',
  '<path d="M3 35Q35 28 51 54Q64 25 97 26Q74 35 55 67L46 68Q30 42 3 35Z" fill="#fffaf1" stroke="#163851" stroke-width="5" stroke-linejoin="round"/>',
]
export function flourish(b, i, reduce) {
  const span = b.querySelector('.glyph')
  b.querySelectorAll('.trick').forEach(o => o.remove())
  const poses = [
    [
      'none',
      'translateX(-.07em) skewX(7deg)',
      'translateX(.11em) skewX(-9deg)',
      'translateX(-.03em)',
      'none',
    ],
    [
      'none',
      'translateY(.07em) scale(1.04,.9)',
      'translateY(-.2em) rotate(5deg)',
      'translateY(.025em)',
      'none',
    ],
    [
      'none',
      'scale(1.11,.86)',
      'scale(.94,1.13)',
      'scale(1.05,.97)',
      'none',
    ],
    [
      'none',
      'rotate(-11deg)',
      'rotate(9deg)',
      'rotate(-4deg)',
      'none',
    ],
  ][i]
  playEffect(span, reduce.matches
    ? [
        {
          color: '#7cf5bc',
        },
        {
          color: '#7cf5bc',
          offset: 0.6,
        },
        {},
      ]
    : poses.map(transform => ({
        transform,
      })), {
    duration: [670, 920, 810, 830][i],
    easing: 'ease-in-out',
  })
  if (reduce.matches)
    return
  for (let j = 0; j < [1, 5, 1, 3][i]; j++) {
    const item = document.createElement('span')
    item.className = `trick t${i}`
    item.setAttribute('aria-hidden', 'true')
    item.innerHTML = `<svg viewBox="0 0 100 100">${sprites[i]}</svg>`
    b.append(item)
    const side = j % 2
      ? -1
      : 1
    const path = [
      ['translate(-42%,90%) scale(.2)', 'translate(5%,90%)', 'translate(160%,80%) scale(.7)'],
      ['translate(0,220%) scale(.1)', `translate(${side * (50 + j * 30)}%,30%) scale(.74)`, `translate(${side * (85 + j * 40)}%,-130%)`],
      [
        'translateY(57%) scale(.05)',
        'translateY(0) scale(1.07)',
        'translateY(8%) scale(.92)',
        'translateY(42%) scale(.2)',
      ],
      ['translate(-24%,130%) scale(.3)', `translate(${42 + j * 33}%,${j * 21}%)`, `translate(${203 + j * 65}%,-80%) scale(.52)`],
    ][i]
    const animation = item.animate(path.map((transform, k) => ({
      transform,
      opacity: k === 0 || k === path.length - 1
        ? 0
        : 1,
    })), {
      duration: [740, 1060, 1470, 1170][i],
      delay: j * 82,
      fill: 'both',
      easing: 'ease-out',
    })
    animation.onfinish = animation.oncancel = () => item.remove()
  }
}
export function sceneEffects(scene, reduce, isNight, sail) {
  const $ = s => scene.querySelector(s)
  const W = scene.querySelector('svg').viewBox.baseVal.width
  function fx(selector, frames, ms, delay = 0) {
    const el = $(selector)
    if (reduce.matches) {
      if (frames.some(f => f.opacity !== undefined)) {
        playEffect(el, {
          opacity: [0.9, 0.9, 0],
        }, {
          duration: 850,
        })
      }
      return
    }
    animatePart(el, frames, ms, delay)
  }
  const balloon = $('#balloon')
  function labels() {
    balloon.setAttribute('aria-label', isNight()
      ? '点亮星灯，按住再松手划过流星'
      : '轻点放飞，按住蓄力后松手飞得更高')
    $('#raincloud').setAttribute('aria-label', isNight()
      ? '轻点云朵，落下星雨'
      : '轻点云朵，雨后看彩虹')
  }
  labels()
  function fly(power) {
    balloon.classList.remove('filling')
    const high = (W < 900
      ? 111
      : 79) + power * (W < 900
      ? 111
      : 94)
    if (!reduce.matches) {
      fx('#flight', [
        {
          transform: 'none',
        },
        {
          transform: `translate(-16px,-${high}px) rotate(-8deg)`,
          offset: 0.37,
        },
        {
          transform: `translate(8px,-${high * 0.75}px) rotate(6deg)`,
          offset: 0.65,
        },
        {
          transform: 'none',
        },
      ], 2320 + power * 1050)
      fx('#fire', [
        {
          opacity: 1,
        },
        {
          opacity: 1,
        },
        {
          opacity: 0,
        },
      ], 880 + power * 550)
      fx('#birds', [
        {
          transform: 'none',
        },
        {
          transform: 'translate(68px,-37px)',
        },
        {
          transform: 'none',
        },
      ], 2200)
      fx('#pennant', [
        {
          transform: 'none',
        },
        {
          transform: 'skewY(-16deg) scale(1.19,.85)',
        },
        {
          transform: 'none',
        },
      ], 985)
    }
    else {
      playEffect($('#fire'), {
        opacity: [1, 1, 0],
      }, {
        duration: 1100,
      })
    }
    if (isNight())
      meteors()
  }
  function meteors() {
    scene.querySelectorAll('#meteors>g>g').forEach((o, i) => {
      playEffect(o, reduce.matches
        ? [
            {
              opacity: 0,
            },
            {
              opacity: 1,
            },
            {
              opacity: 0,
            },
          ]
        : [
            {
              opacity: 0,
              transform: 'translate(80px,-33px)',
            },
            {
              opacity: 1,
              offset: 0.35,
            },
            {
              opacity: 0,
              transform: 'translate(-224px,92px)',
            },
          ], {
        delay: i * 140,
        duration: 1090,
        easing: 'ease-out',
      })
    })
  }
  function rain() {
    const night = isNight()
    $('#drops').setAttribute('opacity', '1')
    $('#drops').querySelectorAll('path').forEach((d, i) => {
      d.setAttribute('stroke', night ? '#fff6ad' : '#1481d1')
      playEffect(d, reduce.matches
        ? [
            {
              opacity: 0.9,
            },
            {
              opacity: 0.9,
            },
            {
              opacity: 0,
            },
          ]
        : [
            {
              opacity: 0,
              transform: 'translate(0,0)',
            },
            {
              opacity: 1,
              offset: 0.22,
            },
            {
              opacity: 0,
              transform: 'translate(-24px,127px)',
            },
          ], {
        duration: reduce.matches
          ? 1200
          : 640 + i % 4 * 70,
        iterations: reduce.matches ? 1 : 3,
        delay: i * 257 % 503,
        easing: 'ease-in',
      })
    })
    fx('#puff', [
      {
        transform: 'none',
      },
      {
        transform: 'scale(1.15,.74)',
      },
      {
        transform: 'scale(.94,1.1)',
      },
      {
        transform: 'none',
      },
    ], 743)
    if (night) {
      meteors()
      return
    }
    const arc = $('#arc')
    playEffect(arc, [
      {
        opacity: 0,
      },
      {
        opacity: 0.89,
        offset: 0.25,
      },
      {
        opacity: 0.72,
        offset: 0.7,
      },
      {
        opacity: 0,
      },
    ], {
      duration: 3460,
      delay: reduce.matches ? 0 : 865,
    })
    if (!reduce.matches) {
      arc.querySelectorAll('path').forEach((o, i) => {
        playEffect(o, [
          {
            strokeDasharray: '0 1',
          },
          {
            strokeDasharray: '1 1',
          },
        ], {
          duration: 1310,
          delay: 860 + i * 55,
          easing: 'ease-out',
          fill: 'backwards',
        })
      })
    }
  }
  function ripple(x, y) {
    const pool = $('#pool')
    pool.setAttribute('transform', `translate(${x} ${y})`)
    pool.innerHTML = `${Array.from({
      length: 3,
    }, (_, i) => `<ellipse rx="${62 + i * 13}" ry="${10 + i * 2}" fill="none" stroke="#ffffe7" stroke-width="2.2" opacity="0"/>`).join('')}<g opacity="0" id="jump"><path d="M-17 0Q-3 -14 15 -2L26 -10V9L14 2Q-3 14 -17 0" fill="#ffc75a"/><circle cx="-10" cy="-1" r="2" fill="#18314d"/></g>`
    pool.querySelectorAll('ellipse').forEach((o, i) => {
      o.style.transformOrigin = '0 0'
      playEffect(o, [
        {
          opacity: 0,
          transform: 'scale(.02)',
        },
        {
          opacity: 1,
          offset: 0.31,
        },
        {
          opacity: 0,
          transform: 'scale(1.32)',
        },
      ], {
        duration: 1140,
        delay: i * 202,
      })
    })
    fx('#jump', [
      {
        opacity: 0,
        transform: 'translate(40px,2px) rotate(60deg)',
      },
      {
        opacity: 1,
        transform: 'translate(25px,-28px) rotate(42deg)',
      },
      {
        opacity: 1,
        transform: 'translate(0,-38px)',
      },
      {
        opacity: 1,
        transform: 'translate(-25px,-28px) rotate(-47deg)',
      },
      {
        opacity: 0,
        transform: 'translate(-46px,4px) rotate(-80deg)',
      },
    ], 856, 136)
  }
  function signal() {
    fx('#flash', [
      {
        opacity: 0,
        transform: 'rotate(18deg)',
      },
      {
        opacity: 1,
        transform: 'rotate(-6deg)',
      },
      {
        opacity: 0,
        transform: 'rotate(-18deg)',
      },
    ], 1490)
    fx('#surprise', [
      {
        opacity: 0,
        transform: 'translateY(22px) scale(.25)',
      },
      {
        opacity: 1,
        transform: 'translateY(-15px) rotate(-13deg)',
      },
      {
        opacity: 1,
        transform: 'rotate(15deg)',
      },
      {
        opacity: 0,
        transform: 'translateY(15px) scale(.2)',
      },
    ], 1980, 355)
    fx('#spray', [
      {
        opacity: 0,
        transform: 'scale(.1)',
      },
      {
        opacity: 0.93,
        transform: 'scale(1.1)',
      },
      {
        opacity: 0,
        transform: 'scale(1.6,.35)',
      },
    ], 1350, 1440)
  }
  function wind(tap) {
    if (tap)
      sail()
    fx('#hull', [
      {
        transform: 'none',
      },
      {
        transform: 'translateY(-14px) rotate(-6deg)',
      },
      {
        transform: 'none',
      },
    ], 960)
    fx('#wake', [
      {
        transform: 'none',
      },
      {
        transform: 'scale(1.7,1.35)',
      },
      {
        transform: 'none',
      },
    ], 1340)
    fx('#birds', [
      {
        transform: 'none',
      },
      {
        transform: 'translate(72px,-25px)',
      },
      {
        transform: 'none',
      },
    ], 2600)
  }
  function change() {
    labels()
    running.get($('#arc'))?.cancel()
    $('#drops').setAttribute('opacity', '0')
    if (!isNight())
      scene.querySelectorAll('#meteors>g>g').forEach(o => running.get(o)?.cancel())
  }
  function letter(i) {
    if (i === 0)
      wind(true)
    if (i === 1)
      fly(0.62)
    if (i === 2) {
      fx('#grove', [
        {
          transform: 'none',
        },
        {
          transform: 'skewX(-6deg) scaleY(1.08)',
        },
        {
          transform: 'skewX(3deg)',
        },
        {
          transform: 'none',
        },
      ], 1370)
    }
    if (i === 3) {
      fx('#birds', [
        {
          transform: 'none',
        },
        {
          transform: 'translate(90px,-52px) rotate(8deg)',
        },
        {
          transform: 'translate(-24px,-23px)',
        },
        {
          transform: 'none',
        },
      ], 2530)
    }
  }
  return {
    rain,
    ripple,
    signal,
    wind,
    change,
    letter,
    fly,
  }
}
