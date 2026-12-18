<script setup lang="ts">
import ForestDialog from './ForestDialog.vue'
import ForestIcon from './ForestIcon.vue'
import ForestImage from './ForestImage.vue'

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
const matches = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  const data = entries.value || []
  return q
    ? data.filter(([t, d]) => t.toLowerCase().includes(q) || d.toLowerCase().includes(q))
    : data.slice(0, 5)
})
watch([keyword, source], () => {
  limit.value = 24
  hits.value?.scrollTo(0, 0)
})
async function load() {
  failed.value = false
  try {
    entries.value = (await import('virtual:forest-search')).default
  }
  catch {
    failed.value = true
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
  <ForestDialog ref="dialog" title="搜索">
    <div class="providers">
      <button :aria-pressed="source === 0" @click="choose(0)">
        站内
      </button>
      <button
        v-for="(item, i) in searchProviders"
        :key="item.label"
        :aria-pressed="source === i + 1"
        @click="choose(i + 1)"
      >
        {{ item.label }}
      </button>
    </div>
    <form @submit.prevent="submit">
      <ForestIcon v-if="!source" name="search" /><img
        v-else
        width="18"
        height="18"
        alt=""
        :src="searchProviders[source - 1].icon"
      >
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
        <ForestIcon name="arrow" />
      </button>
    </form>
    <div ref="hits" class="hits" @scroll.passive="more">
      <p v-if="source">
        按回车打开{{ searchProviders[source - 1].label }}搜索
      </p>
      <button v-else-if="failed" @click="load">
        索引加载失败，点击重试
      </button>
      <p v-else-if="!entries" role="status">
        加载资源索引…
      </p>
      <p v-else-if="!matches.length" role="status">
        没有匹配的资源，试试其他关键词
      </p>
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

<style scoped>
.providers {
  flex-wrap: wrap;
}
.hits a {
  overflow-wrap: anywhere;
}
@media (max-width: 430px) {
  .island .providers {
    gap: 6px;
  }
  .island .providers button {
    padding: 8px;
    flex: 1;
    white-space: nowrap;
  }
}
</style>
