<script setup lang="ts">
import ForestIcon from '~/components/ForestIcon.vue'
import HarborShell from '~/components/HarborShell.vue'
import ResourceCatalog from '~/components/ResourceCatalog.vue'
import SeaBackdrop from '~/components/SeaBackdrop.vue'
import { resourceCategories } from '~/data/resource-categories'

const resourceCount = resourceCategories.reduce((total, category) => total + category.count, 0)
const actions = ['扬帆出航', '飞上云端', '长出新芽', '惊起归鸟']
const year = new Date().getFullYear()

const showSea = ref(false)
let seaFrame = 0
onMounted(() => {
  // 让海湾先绘制一帧，避免屏外插画与首屏 SVG 在同一帧布局。
  seaFrame = requestAnimationFrame(() => {
    seaFrame = requestAnimationFrame(() => {
      showSea.value = true
    })
  })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(seaFrame)
})
</script>

<template>
  <HarborShell>
    <template #hero>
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
    </template>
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
  </HarborShell>
</template>
