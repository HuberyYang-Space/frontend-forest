<script setup lang="ts">
import BaseSearchEngine from '~/components/BaseSearchEngine.vue'
import ForestDialog from '~/components/ForestDialog.vue'
import ForestIcon from '~/components/ForestIcon.vue'
import Nav from '~/components/Nav.vue'
import ResourceCatalog from '~/components/ResourceCatalog.vue'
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
const year = new Date().getFullYear()
let harbor: ReturnType<typeof mountHarbor> | undefined
onMounted(() => {
  harbor = mountHarbor(root.value!)
})
onBeforeUnmount(() => harbor?.destroy())
</script>

<template>
  <div ref="root" class="island">
    <header>
      <div class="wrap bar">
        <button class="brand" aria-label="前端森林，回到首页">
          <svg width="36" height="36" aria-hidden="true" viewBox="0 0 40 40" fill="currentColor">
            <path
              stroke="#25294e"
              stroke-width="2.5"
              fill="#47dc90"
              d="M16 4Q20-1 24 4L33 15Q35 19 31 20L38 29Q40 35 32 35H8Q0 35 2 29L9 20Q5 19 7 15Z"
            />
            <path stroke="#282550" stroke-width="3" stroke-linecap="round" d="M14 23v2m12-2v2" />
            <path d="M17 27q3 6 6 0Z" /></svg>前端森林
        </button>
        <Nav />
        <button class="bayMenu" aria-haspopup="dialog" aria-controls="logbook">
          <svg /><span /><strong />
        </button>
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
      <div class="wordmark">
        <h1 aria-label="前端森林">
          <span
            v-for="(c, i) in '前端森林'"
            :key="c"
            role="button"
            tabindex="0"
            :aria-label="`弹奏${c}字`"
            :data-key="i"
          >{{ c }}</span>
        </h1>
        <p>前端资源一站式导航</p>
        <button id="enter">
          潜入资源海 <ForestIcon name="down" />
        </button>
      </div>
      <div class="journey" />
    </section>
    <main>
      <div class="land">
        <div class="intro wrap">
          <div>
            <h1>海底资源库<span>!</span></h1>
            <p>
              <ForestIcon name="folder" />{{ resourceCategories.length }} 个分类 <i /><ForestIcon
                name="book"
              />{{ resourceCount }} 项资源
            </p>
          </div>
        </div>
      </div>
      <ResourceCatalog @change="harbor?.signalCategory()" />
      <footer class="wrap">
        © HuberyYang 2022 – {{ year }}
        <button class="return">
          返回首页 <ForestIcon name="back" :size="17" />
        </button>
      </footer>
    </main>
    <ForestDialog ref="music" class="music" title="音乐播放器">
      <component :is="MusicPlayer" v-if="MusicPlayer" ref="player" />
      <p v-else-if="playerLoading" role="status">
        正在加载播放器…
      </p>
      <p v-else role="alert">
        播放器加载失败。<button @click="openPlayer">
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
