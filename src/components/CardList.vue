<script setup lang="ts">
import type { Resource } from '~/data/resource-types'
import ForestIcon from './ForestIcon.vue'
import ForestImage from './ForestImage.vue'

defineProps<{ resources: readonly Resource[] }>()
const pastels = [
  '#c6f7de',
  '#caecff',
  '#ffddc3',
  '#dbf7bc',
  '#e3ddff',
  '#ffe0ec',
  '#ffced7',
  '#d8e6ff',
  '#ffeaa5',
]
</script>

<template>
  <article
    v-for="(item, i) in resources"
    :key="item.id"
    :style="{ '--bg': pastels[i % pastels.length], '--angle': `${(i % 2 ? 1 : -1) * (4 + (i % 4))}deg` }"
  >
    <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
    <div class="logo">
      <ForestImage :src="item.iconUrl" />
    </div>
    <h3>{{ item.title }}</h3>
    <p :title="item.content">
      {{ item.content }}
    </p>
    <div class="langs">
      <a
        v-if="item.url.zh"
        :href="item.url.zh"
        target="_blank"
        rel="noopener"
        :aria-label="`${item.title} 中文`"
      >中文</a>
      <a
        v-if="item.url.en"
        :href="item.url.en"
        target="_blank"
        rel="noopener"
        :aria-label="`${item.title} English`"
      >EN</a>
    </div>
    <a
      class="go"
      :href="item.url.zh || item.url.en"
      target="_blank"
      rel="noopener"
      :aria-label="`打开 ${item.title}`"
    ><ForestIcon name="arrow" /></a>
  </article>
</template>
