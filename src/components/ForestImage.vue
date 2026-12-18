<script setup lang="ts">
const props = defineProps<{ src: string }>()
const failed = ref(false)
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <img :src="failed ? '/error.gif' : src" alt="" loading="lazy" decoding="async" @error="failed = true">
</template>
