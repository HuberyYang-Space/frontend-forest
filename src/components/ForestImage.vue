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
  <img v-if="!failed" :src="src" alt="" loading="lazy" decoding="async" @error="failed = true">
  <svg v-else class="fallback" viewBox="0 0 64 64" fill="none" stroke="#102d4b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <g transform="translate(32 33) rotate(12)">
      <circle cx="0" cy="0" r="24" fill="#a4f4ee" />
      <circle cx="0" cy="0" r="18" fill="#e7ffff" stroke-width="2" />
      <path d="M0-16L7 0H-7Z" fill="#ff6446" stroke-width="2.5" />
      <path d="M0 16L7 0H-7Z" fill="#fffbea" stroke-width="2.5" />
      <circle cx="0" cy="0" r="2" fill="#102d4b" />
    </g>
  </svg>
</template>
