<script setup lang="ts">
import { usePageTitle } from '~/composables/usePageTitle'

const today = new Date()
const date = `${today.getMonth() + 1}-${today.getDate()}`
const isGrayTime = date === '4-4' || date === '12-13'

usePageTitle('ヾ(^▽^*)))欢迎回来!', '(｡í _ ì｡)不要走呀')
</script>

<template>
  <div :class="{ grayAll: isGrayTime }">
    <router-view />
  </div>
</template>

<style lang="scss">
.grayAll {
  filter: grayscale(0.95);
}
</style>
