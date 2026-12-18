<script setup lang="ts">
import ForestIcon from './ForestIcon.vue'

const links = [
  ['博客', 'https://blog.huberyyang.site'],
  ['GitHub', 'https://github.com/Hub-yang'],
  ['主页', 'https://react.huberyyang.site'],
  ['音乐', 'https://music.huberyyang.site'],
]
</script>

<template>
  <nav>
    <a v-for="[label, href] in links" :key="label" :href target="_blank" rel="noopener">{{ label }}<ForestIcon name="arrow" :size="13" /></a>
  </nav>
</template>
