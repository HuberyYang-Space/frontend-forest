<script setup lang="ts">
const reef = useTemplateRef<HTMLElement>('reef')
let observer: IntersectionObserver
const dense = matchMedia('(min-resolution: 2dppx), (-webkit-min-device-pixel-ratio: 2)')

// 跨屏或缩放更换动画宿主时，接续每组动景自己的进度。
function moveLayers() {
  const parts = Array.from(reef.value!.querySelectorAll('.shoal > svg.swim, .shore > svg.kelp, .shore > svg.drift'))
  const times = parts.map(part => part.getAnimations({ subtree: true })[0]?.currentTime)
  reef.value!.classList.toggle('layered', dense.matches)
  parts.forEach((part, index) => {
    const next = part.getAnimations({ subtree: true })[0]
    if (next && times[index] != null)
      next.currentTime = times[index]
  })
}

function visibility() {
  reef.value?.classList.toggle('paused', document.hidden)
}
onMounted(() => {
  reef.value!.classList.toggle('layered', dense.matches)
  dense.addEventListener('change', moveLayers)
  visibility()
  document.addEventListener('visibilitychange', visibility)
  // 只在插画滚入视口时播放局部动画，长列表无需逐帧计算可见性。
  // 与视口边缘相切时 isIntersecting 也可能为真。
  const threshold = 0.02
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.target.classList.toggle('in-view', entry.intersectionRatio >= threshold)
  }, { threshold })
  for (const part of reef.value!.querySelectorAll('.seaSide, .shoal, .shelf'))
    observer.observe(part)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', visibility)
  dense.removeEventListener('change', moveLayers)
  observer.disconnect()
})

// t-grass 局部包围盒底边在 y=11.787。投影到岸边视口，保持倾斜时的摆动轴。
function grassPivot(x: number, y: number, angle: number, scale: number) {
  const bottom = y + 11.787 * scale / Math.cos(angle * Math.PI / 180)
  return { '--tilt': `${angle}deg`, 'transformOrigin': `${x / 260 * 100}% ${bottom / 440 * 100}%` }
}

function bubble(seed: number, i: number) {
  return `translate(${Math.sin(i * 3.65 + seed) * 14} ${-24 * i}) scale(${0.22 + (i * 7 + seed) % 5 * 0.146})`
}
</script>

<template>
  <div ref="reef" class="reef" aria-hidden="true">
    <div class="pelagic" />
    <div class="sunbeams">
      <svg viewBox="0 0 1440 820" preserveAspectRatio="none">
        <defs>
          <g id="t-fish">
            <path d="M-27 0Q-11 -17 12 -4Q18 -11 25 -11L22 -1L26 10Q18 9 12 4Q-12 18 -27 0Z" fill="currentColor" />
            <path d="M0 1Q3 8 9 6L7 0ZM-8 -7Q-2 -15 6 -12L3 -6Z" fill="#f18a3e" />
            <path d="M-20 -3Q-10 -9 4 -5Q-8 -4 -14 -1Z" fill="#fff5ad" />
            <ellipse cx="-15" cy="0" rx="2" ry="2" fill="#113a5c" />
          </g>
          <g id="t-bubble">
            <circle r="8" stroke="#acffff" fill="#cffaff" fill-opacity=".1" stroke-width="1.35" stroke-opacity=".73" />
            <path d="M-5 -1Q-4 -5 0 -5" fill="none" stroke="#e3ffff" stroke-width="2" />
            <ellipse cx="3" cy="5" rx="1" ry="1" fill="#d5ffff" />
          </g>
          <g id="t-sparkle">
            <path d="M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12" fill="#adffff" />
          </g>
          <g id="t-stone">
            <path d="M-57 0Q-54 -20 -43 -26L-18 -39Q-2 -45 20 -37Q40 -34 47 -20L58 -3Q63 6 48 8Q0 15 -49 9Q-61 7 -57 0Z" fill="#173b65" />
            <path d="M-56 0Q-51 -21 -42 -25L-17 -38Q-2 -44 20 -36Q39 -34 47 -19L55 -9L24 -11L8 -1L-12 -6L-37 1Z" fill="#32648b" />
            <path d="M-46 -19Q-42 -27 -17 -38Q3 -45 26 -33L1 -29L-5 -21L-20 -24Z" fill="#65a1b0" />
            <path d="M-30 -30L-14 -37L-5 -38" fill="none" stroke="#9edbd7" stroke-width="3" />
            <ellipse cx="-35" cy="-12" rx="5" ry="3" fill="#255375" />
            <ellipse cx="-25" cy="-18" rx="3" ry="2" fill="#255375" />
          </g>
          <g id="t-fan">
            <path d="M0 0 Q10 -29 0 -54T-4 -105M3 -29Q-37 -34 -37 -58T-43 -84M-37 -56Q-55 -59 -63 -71M-2 -64Q27 -63 28 -86T36 -114M27 -83Q43 -85 49 -103M-5 -83Q-24 -90 -21 -113M4 -22Q38 -27 44 -51T61 -75M42 -48Q68 -47 71 -61" fill="none" stroke="#a54563" stroke-width="13" />
            <path d="M0 0 Q10 -29 0 -54T-4 -105M3 -29Q-37 -34 -37 -58T-43 -84M-37 -56Q-55 -59 -63 -71M-2 -64Q27 -63 28 -86T36 -114M27 -83Q43 -85 49 -103M-5 -83Q-24 -90 -21 -113M4 -22Q38 -27 44 -51T61 -75M42 -48Q68 -47 71 -61" fill="none" stroke="#ff6950" stroke-width="10" />
            <path d="M-6 -91L-5 -105M-22 -102L-21 -113M29 -99L36 -114M43 -92L49 -103M-39 -73L-43 -84M-57 -66L-63 -71M50 -64L61 -75M63 -52L71 -61" fill="none" stroke="#ffab63" stroke-width="10" />
          </g>
          <g id="t-grass">
            <g>
              <g transform="translate(0 0) rotate(-58) scale(0.7)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#076e75" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#00a896" />
              </g>
              <g transform="translate(-6 0) rotate(-36) scale(0.98)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#11bc94" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#73df8d" />
              </g>
              <g transform="translate(2 0) rotate(-10) scale(1.23)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#00a58d" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#45db9e" />
              </g>
              <g transform="translate(11 0) rotate(13) scale(1.01)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#076e75" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#00a896" />
              </g>
              <g transform="translate(3 0) rotate(35) scale(0.83)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#11bc94" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#73df8d" />
              </g>
              <g transform="translate(-3 0) rotate(51) scale(0.65)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#00a58d" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#45db9e" />
              </g>
              <g transform="translate(1 0) rotate(2) scale(0.46)">
                <path d="M0 0C-48 -46 9 -83 -13 -127C28 -96 -4 -74 11 -46Q27 -17 0 0" fill="#076e75" />
                <path d="M0 0C-29 -43 12 -73 -13 -127C26 -84 -11 -64 4 -38Q8 -19 0 0" fill="#00a896" />
              </g>
            </g>
          </g>
          <g id="t-tube">
            <g transform="translate(-19 4) rotate(-16) scale(0.82)">
              <path d="M-7 0L-13 -54H13L7 0Z" fill="#ef793c" />
              <path d="M-2 0L0 -54H13L7 0Z" fill="#ffad3d" />
              <ellipse cx="0" cy="-54" rx="13" ry="6" fill="#ffdf65" />
              <ellipse cx="0" cy="-54" rx="8" ry="3" fill="#bc4152" />
              <ellipse cx="-5" cy="-34" rx="2.4" ry="4.4" fill="#ffcd40" />
            </g>
            <g transform="translate(0 4) rotate(0) scale(1.22)">
              <path d="M-7 0L-13 -54H13L7 0Z" fill="#ef793c" />
              <path d="M-2 0L0 -54H13L7 0Z" fill="#ffad3d" />
              <ellipse cx="0" cy="-54" rx="13" ry="6" fill="#ffdf65" />
              <ellipse cx="0" cy="-54" rx="8" ry="3" fill="#bc4152" />
              <ellipse cx="-5" cy="-34" rx="2.4" ry="4.4" fill="#ffcd40" />
            </g>
            <g transform="translate(19 4) rotate(16) scale(0.65)">
              <path d="M-7 0L-13 -54H13L7 0Z" fill="#ef793c" />
              <path d="M-2 0L0 -54H13L7 0Z" fill="#ffad3d" />
              <ellipse cx="0" cy="-54" rx="13" ry="6" fill="#ffdf65" />
              <ellipse cx="0" cy="-54" rx="8" ry="3" fill="#bc4152" />
              <ellipse cx="-5" cy="-34" rx="2.4" ry="4.4" fill="#ffcd40" />
            </g>
          </g>
          <g id="t-shell">
            <path d="M-8 0Q-37 -16 -25 -23Q-30 -35 -16 -33Q-13 -43 -3 -38Q8 -45 13 -34Q28 -37 25 -25Q36 -15 7 0Z" fill="#c0576d" />
            <path d="M-8 -2Q-34 -15 -22 -22Q-26 -33 -14 -30Q-12 -39 -2 -35Q6 -42 12 -31Q24 -34 22 -23Q35 -17 6 -2Z" fill="#ff9982" />
            <path d="M0 -4L-2 -33M-5 -5L-15 -28M-10 -6L-22 -20M4 -4L12 -29M9 -6L22 -21" fill="none" stroke="#ffdfac" stroke-width="3.5" />
            <ellipse cx="0" cy="-1" rx="10" ry="3" fill="#ee7458" />
          </g>
          <g id="t-star">
            <path d="M0 -30C7 -30 7 -11 12 -10S32 -13 31 -7S14 3 16 9S26 30 19 29S3 15 -1 15S-17 29 -22 26S-12 8 -15 4S-35 -5 -30 -10S-12 -7 -9 -10S-6 -29 0 -30Z" fill="#ee622e" stroke="#bc5242" stroke-width="2" />
            <g transform="translate(0 0) rotate(0) scale(1)">
              <path d="M-5 0L-2 -21Q0 -30 2 -20L6 0Z" fill="#ff9940" />
              <ellipse cx="0" cy="-15" rx="1.7" ry="1.7" fill="#ffe282" />
              <ellipse cx="0" cy="-8" rx="2" ry="2" fill="#ffe282" />
            </g>
            <g transform="translate(0 0) rotate(72) scale(1)">
              <path d="M-5 0L-2 -21Q0 -30 2 -20L6 0Z" fill="#ff9940" />
              <ellipse cx="0" cy="-15" rx="1.7" ry="1.7" fill="#ffe282" />
              <ellipse cx="0" cy="-8" rx="2" ry="2" fill="#ffe282" />
            </g>
            <g transform="translate(0 0) rotate(144) scale(1)">
              <path d="M-5 0L-2 -21Q0 -30 2 -20L6 0Z" fill="#ff9940" />
              <ellipse cx="0" cy="-15" rx="1.7" ry="1.7" fill="#ffe282" />
              <ellipse cx="0" cy="-8" rx="2" ry="2" fill="#ffe282" />
            </g>
            <g transform="translate(0 0) rotate(216) scale(1)">
              <path d="M-5 0L-2 -21Q0 -30 2 -20L6 0Z" fill="#ff9940" />
              <ellipse cx="0" cy="-15" rx="1.7" ry="1.7" fill="#ffe282" />
              <ellipse cx="0" cy="-8" rx="2" ry="2" fill="#ffe282" />
            </g>
            <g transform="translate(0 0) rotate(288) scale(1)">
              <path d="M-5 0L-2 -21Q0 -30 2 -20L6 0Z" fill="#ff9940" />
              <ellipse cx="0" cy="-15" rx="1.7" ry="1.7" fill="#ffe282" />
              <ellipse cx="0" cy="-8" rx="2" ry="2" fill="#ffe282" />
            </g>
            <ellipse cx="0" cy="0" rx="4" ry="4" fill="#ffce63" />
          </g>
          <linearGradient id="ribbon" x2="0" y2="1">
            <stop stop-color="#b9fff3" stop-opacity="0" />
            <stop offset=".15" stop-color="#b9fff3" stop-opacity=".9" />
            <stop offset="1" stop-color="#b9fff3" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g class="rayfan" fill="url(#ribbon)">
          <path d="M15 0h48l-123.2 440h-86.4Z" opacity="0.11" />
          <path d="M90 0h13l-84 300h-23.4Z" opacity="0.19" />
          <path d="M126 0h130l-184.8 660h-234Z" opacity="0.12" />
          <path d="M290 0h38l-137.2 490h-68.4Z" opacity="0.075" />
          <path d="M395 0h130l-212.8 760h-234Z" opacity="0.11" />
          <path d="M547 0h19l-170.8 610h-34.2Z" opacity="0.19" />
          <path d="M610 0h70l-137.2 490h-126Z" opacity="0.12" />
          <path d="M768 0h124l-196 700h-223.2Z" opacity="0.075" />
          <path d="M909 0h29l-133 475h-52.2Z" opacity="0.11" />
          <path d="M1100 0h53l-221.2 790h-95.4Z" opacity="0.19" />
          <path d="M1170 0h136l-182 650h-244.8Z" opacity="0.12" />
          <path d="M1334 0h23l-134.4 480h-41.4Z" opacity="0.075" />
          <path d="M1422 0h126l-215.6 770h-226.8Z" opacity="0.11" />
        </g>
      </svg>
    </div>
    <div class="marineDust" />
    <div class="shoal">
      <svg class="swim" viewBox="0 0 254 108">
        <g class="swim" style="color:var(--shoal,#ffc452)">
          <use href="#t-fish" transform="translate(42 55) rotate(-6) scale(0.67)" />
          <use href="#t-fish" transform="translate(90 27) rotate(-6) scale(0.47)" />
          <use href="#t-fish" transform="translate(107 74) rotate(-6) scale(0.57)" />
          <use href="#t-fish" transform="translate(150 47) rotate(-6) scale(0.77)" />
          <use href="#t-fish" transform="translate(188 20) rotate(-6) scale(0.39)" />
          <use href="#t-fish" transform="translate(216 57) rotate(-6) scale(0.42)" />
          <use href="#t-fish" transform="translate(167 86) rotate(-6) scale(0.33)" />
        </g>
      </svg>
    </div>
    <div v-for="side in [0, 1]" :key="`shore${side}`" class="seaSide shore coralLight" :class="{ starboard: side }" :style="{ top: side ? '-6px' : '28px' }">
      <svg viewBox="0 0 260 440">
        <path d="M-2 136Q42 159 52 230L101 270Q131 281 148 319Q90 318 58 351L-2 390Z" fill="#157991" />
        <path d="M0 177L54 242L46 340L0 398Z" fill="#135a7f" />
      </svg>
      <svg class="drift" viewBox="0 0 260 440" :style="{ animationDelay: `${-side}s` }">
        <g :transform="side ? 'translate(109 179) scale(.87)' : 'translate(74 179) scale(.87)'">
          <g class="drift" :style="{ animationDelay: `${-side}s` }">
            <use v-for="(_, i) in 7" :key="i" href="#t-bubble" :transform="bubble(side, i)" />
          </g>
        </g>
      </svg>
      <svg viewBox="0 0 260 440">
        <use href="#t-sparkle" :transform="side ? 'translate(71 94) scale(.55)' : 'translate(134 94) scale(.55)'" />
      </svg>
      <svg class="kelp" viewBox="0 0 260 440" :style="grassPivot(8, 252, 11, side ? 0.8 : 0.92)">
        <g :transform="side ? 'translate(8 252) rotate(11) scale(.8)' : 'translate(8 252) rotate(11) scale(.92)'">
          <use class="kelp" href="#t-grass" />
        </g>
      </svg>
      <svg viewBox="0 0 260 440">
        <use href="#t-fan" :transform="side ? 'translate(46 242) rotate(7) scale(.74)' : 'translate(19 242) rotate(-6) scale(.53)'" />
        <use href="#t-stone" transform="translate(60 282) rotate(-4) scale(1.3)" />
        <use href="#t-stone" transform="translate(-12 292) scale(1.4)" />
        <use href="#t-tube" transform="translate(37 315) rotate(6) scale(.8)" />
      </svg>
      <svg class="kelp" viewBox="0 0 260 440" :style="grassPivot(2, 352, 22, 0.61)">
        <g transform="translate(2 352) rotate(22) scale(.61)">
          <use class="kelp" href="#t-grass" />
        </g>
      </svg>
      <svg viewBox="0 0 260 440">
        <path d="M-3 310Q21 306 41 342L14 372L-3 409Z" fill="#104979" />
        <use href="#t-stone" transform="translate(1 338) scale(.65)" />
        <g class="nightGlow">
          <circle v-for="(_, i) in 20" :key="i" :cx="10 + (i * 47) % 65" :cy="135 + (i * 61) % 205" :r="i % 3 + 1" fill="#8dfff7" />
        </g>
      </svg>
    </div>
    <div v-for="(_, i) in 6" :key="i" class="seaSide" :class="{ starboard: i % 2 }" :style="{ top: `calc(${20 + i * 12}% + ${285 - i * 90}px)` }">
      <svg viewBox="0 0 200 370">
        <g transform="translate(37 160)">
          <g class="drift" :style="{ animationDelay: `${-(9 + i)}s` }">
            <use v-for="(_bubble, j) in 7" :key="j" href="#t-bubble" :transform="bubble(9 + i, j)" />
          </g>
        </g>
        <use href="#t-sparkle" transform="translate(22 210) scale(.67)" />
        <g v-if="i % 3 === 1" color="#7bdadf" opacity=".68">
          <use href="#t-fish" transform="translate(30 270) scale(.56)" />
          <use href="#t-fish" transform="translate(66 251) scale(.38)" />
          <use href="#t-fish" transform="translate(86 280) scale(.29)" />
        </g>
        <g v-else opacity=".68">
          <path d="M0 170Q44 252 40 297L-2 355Z" fill="#103f74" />
          <g transform="translate(0 280) scale(.57)">
            <use class="kelp" href="#t-grass" />
          </g>
          <use :href="i % 3 ? '#t-fan' : '#t-tube'" transform="translate(6 284) rotate(12) scale(.49)" />
          <use href="#t-stone" transform="translate(-5 309) scale(.94)" />
        </g>
      </svg>
    </div>
    <div class="shelf">
      <svg viewBox="0 0 1440 350" class="reefView" preserveAspectRatio="none">
        <path d="M0 115Q88 108 250 165T572 179T905 164T1334 121L1440 97V350H0Z" fill="var(--far)" opacity=".49" />
        <path d="M0 182Q212 99 467 202T878 190T1440 176V350H0Z" fill="var(--shelf)" />
        <path d="M0 135Q153 117 285 199T721 208Q1041 179 1138 204T1440 134V350H0Z" fill="var(--base)" />
      </svg>
      <svg v-for="side in [0, 1]" :key="side" class="ridgeArt" viewBox="0 0 500 290" :style="side ? { right: 0 } : { left: 0 }">
        <g :transform="side ? 'translate(500 0) scale(-1 1)' : undefined">
          <path d="M-4 271V143Q41 125 70 171Q143 156 174 212T318 257L-4 292Z" fill="var(--shelf)" />
          <g v-for="seed in [4 + side, 7]" :key="seed" :transform="seed === 7 ? 'translate(398 204) scale(.57)' : 'translate(217 145) scale(.91)'">
            <g class="drift" :style="{ animationDelay: `${-seed}s` }">
              <use v-for="(_, i) in 7" :key="i" href="#t-bubble" :transform="bubble(seed, i)" />
            </g>
          </g>
          <g class="coralLight">
            <g transform="translate(5 196) scale(1.02)">
              <use class="kelp" href="#t-grass" />
            </g>
            <use href="#t-fan" :transform="side ? 'translate(74 194) rotate(-15) scale(.87)' : 'translate(74 194) rotate(-15) scale(1.09)'" />
            <g :transform="side ? 'translate(144 223) rotate(8) scale(1.14)' : 'translate(144 223) rotate(8) scale(.87)'">
              <use class="kelp" href="#t-grass" />
            </g>
            <use href="#t-fan" :transform="side ? 'translate(236 243) rotate(16) scale(1.12)' : 'translate(236 243) rotate(16) scale(.72)'" />
            <g transform="translate(315 257) rotate(15) scale(.44)">
              <use class="kelp" href="#t-grass" />
            </g>
            <use href="#t-stone" transform="translate(39 225) rotate(-6) scale(1.58)" />
            <use href="#t-stone" transform="translate(185 239) rotate(6) scale(1.21)" />
            <use href="#t-stone" transform="translate(307 265) scale(.94)" />
            <use href="#t-tube" :transform="side ? 'translate(67 241) rotate(12) scale(.88)' : 'translate(111 241) rotate(12) scale(.88)'" />
            <use href="#t-stone" transform="translate(31 277) rotate(-12) scale(1.54)" />
            <g :transform="side ? 'translate(118 265) rotate(5) scale(.54)' : 'translate(80 265) rotate(5) scale(.54)'">
              <use class="kelp" href="#t-grass" />
            </g>
            <use href="#t-stone" transform="translate(145 269) rotate(5) scale(.84)" />
            <g transform="translate(226 279) rotate(16) scale(.46)">
              <use class="kelp" href="#t-grass" />
            </g>
            <use href="#t-stone" transform="translate(266 271) scale(.53)" />
            <use href="#t-tube" transform="translate(342 274) rotate(18) scale(.54)" />
            <use href="#t-stone" transform="translate(386 279) rotate(10) scale(.68)" />
            <use href="#t-stone" transform="translate(448 284) scale(.31)" />
          </g>
          <g v-if="side" class="swim" style="color:var(--shoal,#ffcc48)">
            <use href="#t-fish" transform="translate(266 98) rotate(8) scale(.66)" />
            <use href="#t-fish" transform="translate(313 121) rotate(14) scale(.46)" />
            <use href="#t-fish" transform="translate(338 87) rotate(5) scale(.39)" />
          </g>
          <g v-else>
            <use href="#t-sparkle" transform="translate(295 180) scale(.66)" />
            <use href="#t-sparkle" transform="translate(283 156) scale(.36)" />
          </g>
        </g>
      </svg>
      <svg viewBox="0 0 1440 350" class="reefView" preserveAspectRatio="none">
        <path d="M-1 240Q61 263 154 250T391 262Q520 270 627 243T864 247Q1065 279 1212 251T1441 245V352H-1Z" fill="var(--sand)" />
        <path d="M-1 240Q61 263 154 250T391 262Q520 270 627 243T864 247Q1065 279 1212 251T1441 245" fill="none" stroke="var(--crest)" stroke-width="9" />
        <path d="M0 327Q162 354 384 332T844 329T1440 327V352H0Z" fill="var(--warm)" opacity=".55" />
        <ellipse v-for="(_, i) in 76" :key="i" :cx="(i * 241 + 105) % 1440" :cy="276 + (i * 47) % 74" :rx="1 + i * 7 % 5" ry="1.6" :fill="i % 3 ? 'var(--warm)' : 'var(--glow)'" />
        <path d="M370 285q85 5 154 -9M917 309q81 -22 189 -15M1142 284l20 -3M495 315l32 -5" fill="none" stroke="var(--glow)" stroke-width="3" />
      </svg>
      <svg viewBox="0 0 255 122" class="decor">
        <ellipse cx="89" cy="87" rx="46" ry="7" fill="var(--warm)" />
        <ellipse cx="177" cy="84" rx="27" ry="5" fill="var(--warm)" />
        <use href="#t-star" transform="translate(88 68) rotate(-18) scale(1.16 .9)" />
        <use href="#t-shell" transform="translate(173 81) rotate(10) scale(0.77)" />
        <use href="#t-stone" transform="translate(137 88) scale(0.14)" />
        <use href="#t-stone" transform="translate(212 88) scale(0.12)" />
        <use href="#t-stone" transform="translate(30 98) scale(0.18)" />
      </svg>
    </div>
  </div>
</template>

<style>
.reef,
.reef .pelagic,
.reef .sunbeams {
  position: absolute;
  overflow: clip;
  pointer-events: none;
}
.reef {
  inset: 0;
  z-index: -1;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.reef .pelagic {
  inset: 0;
  background: linear-gradient(
    to bottom,
    #0988b200,
    #0988b2 124px,
    #087fae 340px,
    #12639b 780px,
    #10467f max(75%, 960px),
    #103565
  );
  mask-image: linear-gradient(transparent, black 122px);
}
.reef .pelagic::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  background: linear-gradient(to bottom, #14366900, #143669 124px, #113166 320px, #10265c 680px, #141944 94%);
  transition: opacity 1.55s;
}
.night .reef .pelagic::before {
  opacity: 1;
}
.reef .sunbeams {
  mask-image: linear-gradient(transparent 90px, #000 202px);
  top: -90px;
  width: 100%;
  height: clamp(530px, 61vw, 950px);
  left: 0;
}
.reef .sunbeams > svg {
  width: 100%;
  height: 100%;
  display: block;
}
.reef .sunbeams:after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 47% 54% at 22% 0%, #57ffda38, transparent),
    radial-gradient(ellipse 45% 49% at 89% 8%, #59fbe025, transparent);
  mask-image: linear-gradient(transparent, #000 125px);
}
.reef .marineDust {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  opacity: 0.54;
  background-size:
    353px 411px,
    293px 264px,
    491px 503px,
    199px 116px;
  background-image:
    radial-gradient(ellipse 1.9px 1.9px at 4% 12%, #adfcff 50%, transparent),
    radial-gradient(ellipse 1.3px 1.3px at 15% 27%, #adfcff 50%, transparent),
    radial-gradient(ellipse 2px 2px at 47% 62%, #adfcff 50%, transparent),
    radial-gradient(ellipse 1px 1px at 95% 95%, #adfcff 50%, transparent);
}
.reef .rayfan {
  opacity: 1;
  transition: opacity 1s;
}
.night .reef .rayfan {
  opacity: 0.63;
}
@media (max-width: 665px) {
  .reef .sunbeams {
    width: 140%;
    left: -23%;
    top: -60px;
  }
}
.reef :is(.seaSide, .reefView, .shelf) {
  position: absolute;
  overflow: clip;
}
.reef .drift {
  animation: drifter 8s ease-in-out infinite alternate;
}
.reef .swim {
  animation: swimming 9s ease-in-out infinite alternate;
}
.reef .seaSide {
  width: clamp(105px, 14vw, 340px);
  left: 0;
}
.reef .starboard {
  right: 0;
  left: auto;
  scale: -1 1;
}
.reef .shore {
  width: clamp(85px, 18vw, 430px);
}
.reef .seaSide svg {
  display: block;
  width: 100%;
  height: auto;
}
.reef .kelp {
  transform-origin: 50% 100%;
  transform-box: fill-box;
  animation: weave 4.8s ease-in-out infinite alternate;
}
/* 岸边动景由独立 SVG 运动，静态礁石不用随内部图形逐帧重绘。 */
.reef .shore > svg + svg {
  position: absolute;
  inset: 0;
  overflow: visible;
  transform-box: border-box;
}
/* 普通屏逐帧绘制矢量细节，避免小尺寸图案随整层平移而变糊。 */
.reef:not(.layered) :is(.shoal, .shore) > svg:is(.swim, .drift, .kelp),
.reef.layered :is(.shoal, .shore) svg :is(.swim, .drift, .kelp) {
  animation-name: none;
}
.reef.layered .shore svg.drift {
  --ux: calc(87% / 260);
  --uy: calc(87% / 440);
}
.reef.layered .shoal svg.swim {
  --ux: calc(100% / 254);
  --uy: calc(100% / 108);
}
.reef.layered .shore svg.kelp {
  animation-name: shoreWeave;
}
@keyframes shoreWeave {
  from {
    transform: rotate(var(--tilt)) skewX(-2deg) rotate(calc(-1 * var(--tilt)));
  }
  to {
    transform: rotate(var(--tilt)) skewX(3deg) rotate(calc(-1 * var(--tilt)));
  }
}
@keyframes drifter {
  from {
    transform: translate(calc(-2 * var(--ux, 1px)), calc(6 * var(--uy, 1px)));
  }
  to {
    transform: translate(calc(3 * var(--ux, 1px)), calc(-13 * var(--uy, 1px)));
  }
}
@keyframes swimming {
  0% {
    transform: translate(calc(-10 * var(--ux, 1px)), calc(3 * var(--uy, 1px)));
  }
  50% {
    transform: translate(calc(15 * var(--ux, 1px)), calc(-6 * var(--uy, 1px)));
  }
  100% {
    transform: translate(calc(39 * var(--ux, 1px)), calc(2 * var(--uy, 1px)));
  }
}
@keyframes weave {
  from {
    transform: skewX(-2deg);
  }
  to {
    transform: skewX(3deg);
  }
}
.reef .coralLight {
  transition: filter 1.45s;
}
.night .reef .coralLight {
  filter: hue-rotate(-13deg) saturate(0.96) brightness(0.91);
}
.reef .shoal {
  position: absolute;
  top: 8px;
  width: clamp(114px, 17vw, 282px);
  right: 8%;
}
.reef .shoal svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.reef .nightGlow {
  opacity: 0;
  transition: opacity 1.55s;
}
.night .reef .nightGlow {
  opacity: 1;
}
.reef .shelf {
  inset: auto 0 0;
  height: calc(var(--bedHeight) + 145px);
}
.reef .reefView {
  bottom: 0;
  width: 100%;
  height: 100%;
  left: 0;
}
.reef .ridgeArt {
  position: absolute;
  width: clamp(310px, 34vw, 680px);
  bottom: 70px;
  display: block;
  overflow: visible;
}
.reef .decor {
  position: absolute;
  width: clamp(170px, 18vw, 310px);
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
}
.night .reef {
  --shoal: #a5ffed;
}
.night .reef .nightGlow {
  filter: drop-shadow(0 0 4px #4ff1e9);
}
.reef :is(.shoal, .shelf, .seaSide):not(.in-view) :is(.swim, .kelp, .drift),
.reef.paused :is(.swim, .kelp, .drift) {
  animation-play-state: paused;
}
@media (max-width: 850px) {
  .reef .ridgeArt {
    width: 43vw;
    bottom: 73px;
  }
  .reef .decor {
    bottom: 34px;
    width: 137px;
  }
  .reef .seaSide {
    width: 115px;
  }
  .reef .shore {
    width: 135px;
  }
  .reef .shoal {
    width: 126px;
    right: 6%;
    top: 2px;
  }
}
@media (max-width: 665px) {
  .reef .ridgeArt {
    width: 54vw;
    bottom: 55px;
  }
  .reef .decor {
    bottom: 50px;
    width: 100px;
  }
  .reef .seaSide {
    width: 65px;
  }
  .reef .shore {
    width: 81px;
    translate: 0 62px;
  }
  .reef .shoal {
    right: 7%;
    top: 1px;
    width: 96px;
  }
  .reef .shelf {
    height: 237px;
  }

  .reef .swim {
    animation-duration: 13s;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reef *,
  .reef .pelagic::before {
    animation: none !important;
    transition: none !important;
  }
}
</style>
