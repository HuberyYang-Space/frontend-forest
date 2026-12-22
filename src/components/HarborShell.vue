<script setup lang="ts">
import { useRouter } from 'vue-router'
import BaseSearchEngine from '~/components/BaseSearchEngine.vue'
import ForestDialog from '~/components/ForestDialog.vue'
import ForestIcon from '~/components/ForestIcon.vue'
import ForestMark from '~/components/ForestMark.vue'
import Nav from '~/components/Nav.vue'
import SceneNotice from '~/components/SceneNotice.vue'
import SeaLoader from '~/components/SeaLoader.vue'
import { mountHarbor } from '~/motion/harbor'
import { recoverNavigation } from '~/navigation'
import '~/styles/harbor.css'
import '~/styles/states.css'

const props = defineProps<{ status?: 404 | 500 }>()
const router = useRouter()
const root = useTemplateRef<HTMLElement>('root')
const search = useTemplateRef<InstanceType<typeof BaseSearchEngine>>('search')
const navigation = useTemplateRef<InstanceType<typeof ForestDialog>>('navigation')
const music = useTemplateRef<InstanceType<typeof ForestDialog>>('music')
const MusicPlayer = shallowRef<typeof import('~/components/MusicPlayer.vue').default>()
const player = useTemplateRef<{ scrollActive: () => void }>('player')
const playerLoading = ref(false)
const playerFailed = ref(false)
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
    playerFailed.value = true
  }
  finally {
    playerLoading.value = false
  }
}
let harbor: ReturnType<typeof mountHarbor> | undefined
onMounted(() => {
  harbor = mountHarbor(root.value!, props.status)
})
onBeforeUnmount(() => harbor?.destroy())
</script>

<template>
  <div ref="root" class="island" :class="{ err: status, storm: status === 500, night: status === 500 }">
    <header>
      <div class="wrap bar">
        <button class="brand" aria-label="前端森林，回到首页" @click="status && recoverNavigation(router, '/')">
          <ForestMark />前端森林
        </button>
        <Nav />
        <button class="search" aria-label="搜索资源或网页" aria-keyshortcuts="/" title="搜索资源或网页（/）" @click="search?.open()">
          <ForestIcon name="search" :size="20" />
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
      <slot name="hero" />
    </section>
    <slot />
    <ForestDialog ref="music" class="radio" title="音乐播放器">
      <component :is="MusicPlayer" v-if="MusicPlayer" ref="player" />
      <SeaLoader v-else-if="playerLoading">
        正在加载播放器…
      </SeaLoader>
      <SceneNotice v-else-if="playerFailed" art="silent" title="播放器加载失败" description="播放器暂时无法打开，请稍后重试。" retry="重新加载" @retry="openPlayer" />
    </ForestDialog>
    <BaseSearchEngine ref="search" />
    <ForestDialog ref="navigation" title="网站导航">
      <Nav class="navlinks" />
    </ForestDialog>
  </div>
</template>
