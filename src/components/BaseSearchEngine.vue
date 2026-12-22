<script setup lang="ts">
import ForestDialog from './ForestDialog.vue'
import ForestIcon from './ForestIcon.vue'
import ForestImage from './ForestImage.vue'
import ForestMark from './ForestMark.vue'
import SceneNotice from './SceneNotice.vue'
import SeaLoader from './SeaLoader.vue'

const searchProviders = [
  {
    label: '百度',
    icon: '/images/search-icons/baidu.webp',
    url: 'https://www.baidu.com/s',
    queryParam: 'wd',
  },
  {
    label: '谷歌',
    icon: '/images/search-icons/google.webp',
    url: 'https://www.google.com/search',
    queryParam: 'q',
  },
  {
    label: '必应',
    icon: '/images/search-icons/bing.webp',
    url: 'https://cn.bing.com/search',
    queryParam: 'q',
  },
] as const
const dialog = useTemplateRef<InstanceType<typeof ForestDialog>>('dialog')
const input = useTemplateRef<HTMLInputElement>('input')
const hits = useTemplateRef<HTMLElement>('hits')
const source = ref(0)
const keyword = ref('')
const entries = shallowRef<typeof import('virtual:forest-search').default>()
const failed = ref(false)
const composing = ref(false)
const limit = ref(24)
const keywords = computed(() => entries.value?.map(([title, description]) => [
  title.toLowerCase(),
  description.toLowerCase(),
]))
const matches = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  const data = entries.value || []
  if (!q)
    return data.slice(0, 5)
  const index = keywords.value
  return index
    ? data.filter((_, i) => index[i][0].includes(q) || index[i][1].includes(q))
    : []
})
watch([keyword, source], () => {
  limit.value = 24
  hits.value?.scrollTo(0, 0)
})
function clearKeyword() {
  keyword.value = ''
  input.value?.focus()
}

const loading = ref(false)
async function load() {
  if (loading.value)
    return
  loading.value = true
  failed.value = false
  try {
    entries.value = (await import('virtual:forest-search')).default
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}
function open() {
  if (document.querySelector('dialog[open]'))
    return
  keyword.value = ''
  source.value = 0
  composing.value = false
  dialog.value?.open()
  input.value?.focus()
  if (!entries.value)
    void load()
}
function choose(i: number) {
  source.value = i
  input.value?.focus()
}
function more() {
  if (hits.value && hits.value.scrollTop + hits.value.clientHeight >= hits.value.scrollHeight - 120)
    limit.value += 24
}
function submit() {
  const q = keyword.value.trim()
  if (!q || composing.value)
    return
  const provider = searchProviders[source.value - 1]
  if (!provider) {
    hits.value?.querySelector('a')?.click()
    return
  }
  const target = new URL(provider.url)
  target.searchParams.set(provider.queryParam, q)
  window.open(target.href, '_blank', 'noopener')
}
function shortcut(e: KeyboardEvent) {
  if (
    e.defaultPrevented
    || e.repeat
    || e.isComposing
    || e.keyCode === 229
    || e.ctrlKey
    || e.metaKey
    || e.altKey
    || e.shiftKey
    || document.querySelector('dialog[open]')
  ) {
    return
  }
  if (
    e.target instanceof HTMLElement
    && (e.target.isContentEditable || e.target.matches('input,textarea,select'))
  ) {
    return
  }
  if (e.key === '/' || (e.key === 'Enter' && e.target === document.body)) {
    e.preventDefault()
    open()
  }
}
function guard(e: KeyboardEvent) {
  if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229 || composing.value || e.repeat))
    e.preventDefault()
}
onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
defineExpose({ open })
</script>

<template>
  <ForestDialog ref="dialog" class="finder" title="搜索">
    <div class="providers" :style="{ '--pos': source }">
      <button :aria-pressed="source === 0" @click="choose(0)">
        <ForestMark />站内
      </button>
      <button
        v-for="(item, i) in searchProviders"
        :key="item.label"
        :aria-pressed="source === i + 1"
        @click="choose(i + 1)"
      >
        <img loading="lazy" :src="item.icon" alt="">{{ item.label }}
      </button>
    </div>
    <form id="query" @submit.prevent="submit">
      <span id="queryMark">
        <ForestIcon v-if="!source" name="book" :size="20" />
        <img v-else alt="" :src="searchProviders[source - 1].icon">
      </span>
      <input
        ref="input"
        v-model="keyword"
        autocomplete="off"
        aria-label="关键词"
        :placeholder="source ? '输入网页搜索关键词' : '输入名称或描述'"
        @compositionstart="composing = true"
        @compositionend="composing = false"
        @keydown="guard"
      >
      <button aria-label="搜索">
        <ForestIcon name="search" :size="19" />
      </button>
    </form>
    <div ref="hits" class="hits" :class="{ outside: !!source }" aria-live="polite" @scroll.passive="more">
      <p v-if="source">
        按回车打开{{ searchProviders[source - 1].label }}搜索
      </p>
      <SceneNotice v-else-if="failed" art="search" title="搜索索引加载失败" retry="重试" @retry="load" />
      <SeaLoader v-else-if="loading">
        正在加载搜索索引…
      </SeaLoader>
      <SceneNotice v-else-if="entries && !matches.length" art="seek" title="暂无相关资源" description="换个关键词或使用搜索引擎">
        <button class="action soft" @click="clearKeyword">
          清空关键词
        </button>
      </SceneNotice>
      <template v-else>
        <a
          v-for="[name, , img, url, label] in matches.slice(0, limit)"
          :key="url + name"
          :href="url"
          target="_blank"
          rel="noopener"
        ><ForestImage :src="img" />{{ name }}<small>{{ label }}</small><ForestIcon name="arrow" :size="16" /></a>
      </template>
    </div>
  </ForestDialog>
</template>
