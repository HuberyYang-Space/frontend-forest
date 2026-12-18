<script setup lang="ts">
import { useResourceCategory } from '~/composables/useResourceCategory'
import { loadResourceCategory } from '~/data/resource-catalog'
import { resourceCategories as categories } from '~/data/resource-categories'
import CardList from './CardList.vue'
import ForestDialog from './ForestDialog.vue'
import ForestIcon from './ForestIcon.vue'

const emit = defineEmits<{ change: [] }>()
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
function stop() {
  for (const animation of effects) animation.cancel()
  effects.clear()
}
function animate(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  const animation = el.animate(frames, options)
  effects.add(animation)
  animation.onfinish = animation.oncancel = () => effects.delete(animation)
}
onMounted(() => motion.addEventListener('change', stop))
onBeforeUnmount(() => {
  stop()
  motion.removeEventListener('change', stop)
})
function select(index: number, focus = false) {
  chooser.value?.close()
  const next = (index + categories.length) % categories.length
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
  emit('change')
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
  select(Number((event.target as HTMLElement).dataset.i) + delta, true)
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
    <aside aria-label="资源分类">
      <div ref="rail" class="rail" @keydown="navigate">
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
        <button class="choose" aria-label="选择分类" @click="chooser?.open()">
          <b>{{ category.label }}</b><ForestIcon name="down" :size="19" />
        </button>
        <span class="total">{{ category.count }}</span>
        <div class="paging">
          <button aria-label="上一分类" @click="select(active - 1)">
            <ForestIcon name="left" :size="17" />
          </button>
          <button aria-label="下一分类" @click="select(active + 1)">
            <ForestIcon name="right" :size="17" />
          </button>
        </div>
        <div class="fill" />
        <button class="all" @click="chooser?.open()">
          <ForestIcon name="grid" :size="16" />全部分类
        </button>
        <div class="views">
          <button aria-label="卡片视图" :aria-pressed="!list" @click="list = false">
            <ForestIcon name="grid" :size="17" />
          </button><button aria-label="列表视图" :aria-pressed="list" @click="list = true">
            <ForestIcon name="list" :size="19" />
          </button>
        </div>
      </div>
      <div class="content" :aria-busy="status === 'loading'">
        <div id="cards" ref="cards" :class="list ? 'rows' : 'tiles'">
          <CardList v-if="status === 'ready'" :resources="shown" />
          <template v-else-if="status === 'loading'">
            <div v-for="n in 4" :key="n" class="skeleton" aria-hidden="true" />
          </template>
        </div>
        <p v-if="status === 'loading'" class="loading" role="status">
          正在加载{{ category.label }}…
        </p>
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
.skeleton {
  height: 200px;
  background: #ffffff50;
  border-radius: var(--round);
  animation: appear 0.2s 0.18s backwards;
}
.rows .skeleton {
  height: 75px;
}
.loading,
.problem {
  padding: 20px;
  background: var(--surface);
  border: var(--edge);
  border-radius: var(--round);
}
.loading {
  animation: appear 0.2s 0.18s backwards;
}
.problem button {
  padding: 6px 12px;
  border: var(--edge);
  background: var(--accent);
  border-radius: 16px;
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
</style>
