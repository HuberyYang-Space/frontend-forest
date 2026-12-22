<script setup lang="ts">
import BaseSearchEngine from '~/components/BaseSearchEngine.vue'
import ForestDialog from '~/components/ForestDialog.vue'
import ForestIcon from '~/components/ForestIcon.vue'
import ForestMark from '~/components/ForestMark.vue'
import Nav from '~/components/Nav.vue'
import ResourceCatalog from '~/components/ResourceCatalog.vue'
import SeaBackdrop from '~/components/SeaBackdrop.vue'
import { resourceCategories } from '~/data/resource-categories'
import { mountHarbor } from '~/motion/harbor'
import '~/styles/harbor.css'

const root = useTemplateRef<HTMLElement>('root')
const search = useTemplateRef<InstanceType<typeof BaseSearchEngine>>('search')
const navigation = useTemplateRef<InstanceType<typeof ForestDialog>>('navigation')
const music = useTemplateRef<InstanceType<typeof ForestDialog>>('music')
const MusicPlayer = shallowRef<typeof import('~/components/MusicPlayer.vue').default>()
const player = useTemplateRef<{ scrollActive: () => void }>('player')
const playerLoading = ref(false)
async function openPlayer() {
  music.value?.open()
  if (MusicPlayer.value) {
    player.value?.scrollActive()
    return
  }
  if (playerLoading.value)
    return
  playerLoading.value = true
  try {
    MusicPlayer.value = (await import('~/components/MusicPlayer.vue')).default
  }
  catch {
    MusicPlayer.value = undefined
  }
  finally {
    playerLoading.value = false
  }
}
const resourceCount = resourceCategories.reduce((total, category) => total + category.count, 0)
const actions = ['扬帆出航', '飞上云端', '长出新芽', '惊起归鸟']
const year = new Date().getFullYear()
let harbor: ReturnType<typeof mountHarbor> | undefined
const showSea = ref(false)
let seaFrame = 0
onMounted(() => {
  harbor = mountHarbor(root.value!)
  // 分开首屏 SVG 和屏外插画的布局，在入场起播前完成海底挂载。
  seaFrame = requestAnimationFrame(() => {
    showSea.value = true
  })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(seaFrame)
  harbor?.destroy()
})
</script>

<template>
  <div ref="root" class="island">
    <header>
      <div class="wrap bar">
        <button class="brand" aria-label="前端森林，回到首页">
          <ForestMark />前端森林
        </button>
        <Nav />
        <button class="search" aria-label="搜索资源或网页" @click="search?.open()">
          <ForestIcon name="search" :size="19" /><span>搜索资源或网页</span><kbd>/</kbd>
        </button>
        <button class="sound" aria-label="音乐播放器" @click="openPlayer">
          <ForestIcon name="sound" :size="20" />
        </button>
        <button class="menu" aria-label="网站导航" @click="navigation?.open()">
          <ForestIcon name="menu" :size="20" />
        </button>
      </div>
    </header>
    <section id="hero">
      <div id="scene" />
      <div id="sign">
        <h1 aria-label="前端森林">
          <b
            v-for="(c, i) in '前端森林'"
            :key="c"
            role="button"
            tabindex="0"
            :aria-label="`${c}，${actions[i]}`"
            :data-key="i"
          ><span class="glyph">{{ c }}</span></b>
        </h1>
        <p>前端资源一站式导航</p>
        <button id="enter">
          开始 <ForestIcon name="dive" />
        </button>
      </div>
    </section>
    <main>
      <SeaBackdrop v-if="showSea" />
      <div class="land">
        <div class="intro wrap">
          <div>
            <div class="totals" aria-label="资源统计">
              <span><svg viewBox="0 0 40 36" aria-hidden="true"><g stroke="#102d4b" stroke-width="2.6" stroke-linejoin="round"><path fill="#ffae37" d="M3 30V7Q3 3 7 3H15L20 8H33Q36 8 36 12V30Z" /><path fill="#fff9dd" d="M8 26V11H31V26Z" /><path fill="#ffe76a" d="M3 29L6 17Q7 14 10 14H35Q39 14 38 18L35 29Q34 33 30 33H7Q3 33 3 29Z" /></g><path d="M14 20H30" stroke="#fff8bf" stroke-width="3" stroke-linecap="round" /></svg><strong>{{ resourceCategories.length }}</strong> 个分类</span><i /><span><svg viewBox="0 0 40 36" aria-hidden="true"><g stroke="#102d4b" stroke-width="2.6" stroke-linejoin="round"><path fill="#45e4a4" d="M2 8H38V32Q26 29 20 34Q12 30 2 32Z" /><path fill="#fffbea" d="M5 4Q13 2 20 7Q27 2 35 4V27Q26 25 20 30Q13 26 5 27ZM20 7V30" /><path fill="#ff7459" d="M25 5V17L28 14L31 16V4Z" /></g><path stroke="#83b7c2" stroke-width="2" stroke-linecap="round" d="M10 11l5 1m-5 5 5 1" /></svg><strong>{{ resourceCount }}</strong> 项资源</span>
            </div>
          </div>
        </div>
      </div>
      <ResourceCatalog />
      <footer class="wrap">
        <span>© HuberyYang 2022 – {{ year }}</span>
        <button class="return">
          <span>返回首页</span> <ForestIcon name="back" :size="17" />
        </button>
      </footer>
    </main>
    <ForestDialog ref="music" class="radio" title="音乐播放器">
      <component :is="MusicPlayer" v-if="MusicPlayer" ref="player" />
      <p v-else-if="playerLoading" role="status">
        正在加载播放器…
      </p>
      <p v-else class="problem" role="alert">
        播放器加载失败。<button class="retry" @click="openPlayer">
          重新加载
        </button>
      </p>
    </ForestDialog>
    <BaseSearchEngine ref="search" />
    <ForestDialog ref="navigation" title="网站导航">
      <Nav class="navlinks" />
    </ForestDialog>
  </div>
</template>
