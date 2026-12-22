<script setup lang="ts">
import { useResourceCategory } from '~/composables/useResourceCategory'
import { loadResourceCategory } from '~/data/resource-catalog'
import { resourceCategories as categories } from '~/data/resource-categories'
import CardList from './CardList.vue'
import ForestDialog from './ForestDialog.vue'
import ForestIcon from './ForestIcon.vue'

import SceneNotice from './SceneNotice.vue'
import SeaLoader from './SeaLoader.vue'

const active = ref(0)
const category = computed(() => categories[active.value])
const { resources, status, errorMessage, retry } = useResourceCategory(
  computed(() => category.value.id),
  loadResourceCategory,
)
// 与原稿首屏保持相同的推荐顺序，不改变原始数据和其他分类。
const featured = [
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
function order(name: string) {
  const pos = featured.indexOf(name)
  return pos < 0
    ? featured.length
    : pos
}
const shown = computed(() =>
  active.value === 0
    ? [...resources.value].sort((a, b) => order(a.title) - order(b.title))
    : resources.value,
)
const list = ref(false)
const chooser = useTemplateRef<InstanceType<typeof ForestDialog>>('chooser')
const rail = useTemplateRef<HTMLElement>('rail')
const cards = useTemplateRef<HTMLElement>('cards')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const effects = new Set<Animation>()
const paging = useTemplateRef<HTMLElement>('paging')
const stopped = ref<'first' | 'last'>()
const atEnd = ref(false)
const firstCategory = computed(() => active.value === 0)
const lastCategory = computed(() => active.value === categories.length - 1)
let endTimer: number | undefined
let lastBounce = -Infinity
const rebounds: Animation[] = []
function updateFade() {
  const bar = rail.value
  atEnd.value = !!bar && bar.scrollWidth - bar.scrollLeft - bar.clientWidth < 3
}
function clearEnd() {
  clearTimeout(endTimer)
  stopped.value = undefined
  lastBounce = -Infinity
  for (const a of rebounds) a.cancel()
  rebounds.length = 0
}
function feedback(dir: -1 | 1) {
  const bar = rail.value
  const button = paging.value?.children[dir < 0
    ? 0
    : 1]
  if (!bar?.parentElement || !button)
    return
  clearTimeout(endTimer)
  stopped.value = dir < 0
    ? 'first'
    : 'last'
  endTimer = window.setTimeout(clearEnd, 1460)
  const now = performance.now()
  if (motion.matches || now - lastBounce < 430)
    return
  lastBounce = now
  for (const a of rebounds) a.cancel()
  rebounds.length = 0
  const bounce = (el: Element, frames: Keyframe[], duration: number) => el.animate(frames, { duration, easing: 'cubic-bezier(.22,.65,.28,1)' })
  rebounds.push(
    bounce(button, [
      { translate: '0px', scale: 1 },
      { translate: `${dir * 3}px`, scale: 0.9, offset: 0.21 },
      { translate: `${-dir * 1.5}px`, scale: 1.03, offset: 0.57 },
      { translate: '0px', scale: 1 },
    ], 445),
    bounce(bar.parentElement, [
      { translate: '0px' },
      { translate: `${dir * 5}px`, offset: 0.24 },
      { translate: `${-dir * 1.4}px`, offset: 0.61 },
      { translate: '0px' },
    ], 480),
    bounce(bar, [
      { translate: '0px' },
      { translate: `${dir * 4}px`, offset: 0.3 },
      { translate: `${-dir * 1.5}px`, offset: 0.67 },
      { translate: '0px' },
    ], 510),
  )
}
function stop() {
  clearEnd()
  for (const animation of effects) animation.cancel()
  effects.clear()
}
function animate(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  const animation = el.animate(frames, options)
  effects.add(animation)
  animation.onfinish = animation.oncancel = () => effects.delete(animation)
}
function resize() {
  clearEnd()
  updateFade()
}
onMounted(() => {
  motion.addEventListener('change', stop)
  window.addEventListener('resize', resize)
  updateFade()
})
onBeforeUnmount(() => {
  stop()
  window.removeEventListener('resize', resize)
  motion.removeEventListener('change', stop)
})
function select(next: number, focus = false) {
  if (next < 0 || next >= categories.length) {
    feedback(next < 0
      ? -1
      : 1)
    return
  }
  chooser.value?.close()
  clearEnd()
  const bar = rail.value
  const item = bar?.children[next] as HTMLElement | undefined
  if (!item || !bar)
    return
  if (focus)
    item.focus({ preventScroll: true })
  if (next === active.value)
    return
  stop()
  active.value = next
  bar.scrollTo({
    left: item.offsetLeft - (bar.clientWidth - item.clientWidth) / 2,
    behavior: motion.matches ? 'auto' : 'smooth',
  })
  if (!motion.matches) {
    animate(
      item,
      [
        { transform: 'scale(.87)' },
        { transform: 'scale(1.035)', offset: 0.65 },
        { transform: 'none' },
      ],
      { duration: 300, easing: 'ease-out' },
    )
  }
}
function navigate(event: KeyboardEvent) {
  const keys: Record<string, number> = {
    ArrowLeft: -1,
    ArrowUp: -1,
    ArrowRight: 1,
    ArrowDown: 1,
  }
  const delta = keys[event.key]
  if (!delta)
    return
  event.preventDefault()
  const index = (event.target as HTMLElement).dataset.i
  const next = Number(index ?? active.value) + delta
  if (!event.repeat || (next >= 0 && next < categories.length))
    select(next, index !== undefined)
}
function reload() {
  location.reload()
}
let first = true
watch(
  [resources, list],
  () => {
    if (status.value !== 'ready' || !cards.value)
      return
    if (first) {
      first = false
      return
    }
    if (motion.matches)
      return
    for (const a of effects) {
      if (a.effect instanceof KeyframeEffect && a.effect.target?.tagName === 'ARTICLE')
        a.cancel()
    }
    const items = cards.value.children
    for (let i = 0; i < Math.min(items.length, 16); i++) {
      animate(
        items[i],
        [
          { opacity: 0.45, transform: 'translateY(17px) scale(.965)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 355,
          delay: Math.min(i, 6) * 16,
          easing: 'cubic-bezier(.18,.85,.24,1.22)',
          fill: 'backwards',
        },
      )
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="wrap layout">
    <aside aria-label="资源分类" :data-stop="stopped" :class="{ 'rail-end': atEnd || lastCategory }">
      <div ref="rail" class="rail" @scroll.passive="updateFade" @keydown="navigate">
        <button
          v-for="(item, i) in categories"
          :key="item.id"
          class="cat"
          :data-i="i"
          :aria-pressed="active === i"
          @click="select(i)"
        >
          <ForestIcon :name="item.label" :size="19" /><strong>{{ item.label }}</strong><small>{{ item.count }}</small>
        </button>
      </div>
    </aside>
    <section class="results" :aria-label="category.label">
      <div class="heading">
        <div ref="paging" class="paging" role="group" aria-label="切换分类" @keydown="navigate">
          <button aria-label="上一分类" :aria-disabled="firstCategory" :aria-description="firstCategory ? '已是第一个分类' : undefined" :class="{ 'at-stop': stopped === 'first' }" @click="select(active - 1)">
            <ForestIcon name="left" :size="17" />
          </button>
          <button aria-label="下一分类" :aria-disabled="lastCategory" :aria-description="lastCategory ? '已是最后一个分类' : undefined" :class="{ 'at-stop': stopped === 'last' }" @click="select(active + 1)">
            <ForestIcon name="right" :size="17" />
          </button>
        </div>
        <div class="fill">
          <div v-if="status === 'loading'" class="haul" :class="{ compact: list }">
            <SeaLoader>正在加载资源…</SeaLoader>
          </div>
        </div>
        <button class="all" @click="chooser?.open()">
          <ForestIcon name="grid" :size="16" />全部分类
        </button>
        <div class="views" role="group" aria-label="资源视图" :style="{ '--pos': Number(list) }">
          <button aria-label="卡片视图" :aria-pressed="!list" @click="list = false">
            <ForestIcon name="grid" :size="17" />
          </button><button aria-label="列表视图" :aria-pressed="list" @click="list = true">
            <ForestIcon name="list" :size="19" />
          </button>
        </div>
      </div>
      <div class="content" :aria-busy="status === 'loading'">
        <div id="cards" ref="cards" :class="list ? 'rows' : 'tiles'">
          <CardList v-if="status === 'ready' && shown.length" :resources="shown" />
          <div v-else-if="status === 'ready'" class="missing">
            <SceneNotice art="chest" title="分类为空" description="换个分类，继续探索吧。">
              <button class="action" @click="chooser?.open()">
                全部分类
              </button>
            </SceneNotice>
          </div>
          <template v-else-if="status === 'loading'">
            <div v-for="n in 8" :key="n" class="skeleton" aria-hidden="true" :style="{ '--i': n - 1 }">
              <div class="sq" /><div class="fakeName" /><div class="fakeBody" /><div class="fakeEnd" /><div class="fakeFoot" /><b />
            </div>
          </template>
        </div>

        <div v-if="status === 'error'" class="problem" role="alert">
          {{ errorMessage }} <button @click="retry">
            重试
          </button>
          <button @click="reload">
            重新载入页面
          </button>
        </div>
      </div>
    </section>
    <ForestDialog ref="chooser" title="全部分类">
      <div class="allcats">
        <button
          v-for="(item, i) in categories"
          :key="item.id"
          class="cat"
          :aria-pressed="active === i"
          @click="select(i)"
        >
          <ForestIcon :name="item.label" :size="19" /><strong>{{ item.label }}</strong><small>{{ item.count }}</small>
        </button>
      </div>
    </ForestDialog>
  </div>
</template>

<style scoped>
/* 让正在切换、失败和短分类都保有足够的滚动范围。 */
.content {
  min-height: 100vh;
}
.problem {
  padding: 20px;
  background: var(--surface);
  border: var(--edge);
  border-radius: var(--round);
}
.skeleton {
  --wash: #def6f8;
  position: relative;
  overflow: hidden;
  background: color-mix(in srgb, var(--wash) 80%, transparent);
  border: 2px solid #102d4b;
  border-radius: 22px;
  box-shadow: 0 4px 0 #102d4b;
  padding: 20px;
  display: grid;
  align-items: center;
  grid-template-columns: 54px 1fr;
  gap: 16px;
}
.skeleton:nth-child(4n + 1) {
  --wash: #c2fae0;
}
.skeleton:nth-child(4n + 3) {
  --wash: #ffe7d0;
}
.skeleton:nth-child(4n) {
  --wash: #ddf6ff;
}
.skeleton div {
  border-radius: 20px;
  background: #fff9;
  height: 12px;
}
.skeleton .sq {
  width: 54px;
  height: 54px;
  border-radius: 16px;
}
.skeleton .fakeName {
  height: 18px;
  width: 61%;
}
.skeleton .fakeBody,
.skeleton .fakeEnd {
  grid-column: span 2;
}
.skeleton .fakeBody {
  margin-top: 4px;
}
.skeleton .fakeEnd {
  width: 68%;
  margin-top: -4px;
}
.skeleton .fakeFoot {
  height: 23px;
  width: 82px;
  margin-top: 8px;
}
.skeleton b {
  position: absolute;
  inset: 0;
  background: linear-gradient(106deg, transparent 25%, #ffffff5e 49%, transparent 73%);
  animation: flowThrough 2.5s ease-in-out calc(var(--i) * 0.09s - 1.3s) infinite;
}
.rows .skeleton {
  display: flex;
  padding: 13px 22px;
  gap: 20px;
}
.rows .sq {
  width: 44px;
  height: 44px;
}
.rows .fakeName {
  width: 17%;
}
.rows .fakeBody {
  width: 40%;
  margin: 0;
}
.rows .fakeFoot {
  margin: 0 0 0 auto;
}
.rows .fakeEnd {
  display: none;
}
@keyframes flowThrough {
  0% {
    transform: translateX(-100%);
  }
  75%,
  100% {
    transform: translateX(100%);
  }
}
.skeleton {
  min-height: 215px;
}
.rows .skeleton {
  min-height: 76px;
}

.heading {
  position: relative;
}
.haul {
  display: flex;
  justify-content: center;
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  pointer-events: none;
  white-space: nowrap;
}
@media (min-width: 666px) {
  .haul :deep(.shoalLoad) {
    color: white;
    min-height: 40px;
    letter-spacing: 0.04em;
    font-size: 17px;
  }
}
@media (min-width: 666px) and (max-width: 815px) {
  .haul {
    left: 44%;
  }
  .haul :deep(.shoalLoad) {
    font-size: 14px;
    gap: 6px;
  }
}
@media (max-width: 665px) {
  .rows .fakeFoot {
    display: none;
  }
  .rows .fakeName {
    width: 26%;
  }
  .rows .fakeBody {
    flex: 1;
  }

  .haul {
    top: calc(100% + 117px);
    z-index: 2;
  }
  .haul.compact {
    top: calc(100% + 56px);
  }
  .haul :deep(.shoalLoad) {
    padding: 0 14px;
    gap: 8px;
    width: auto;
    background: #fffef2;
    border: 2px solid #102d4b;
    border-radius: 50px;
    min-height: 48px;
    font-size: 14px;
    box-shadow: 0 3px #102d4b;
  }

  .tiles .skeleton {
    min-height: 168px;
  }
}
</style>
