<script setup lang="ts">
defineProps<{ name: string, size?: number }>()
const shapes: Record<string, string> = {
  home: 'M3 11L12 3L21 11M5 10V21H10V15H14V21H19V10',
  mute: 'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9',
  retry: 'M4 10A8 8 0 1 1 5 17M4 4V10H10',
  arrow: 'M5 19L19 5M6 5H19V18',
  back: 'M5 12L12 5L19 12M12 5V20',
  dive: 'M12 3V21M5 14L12 21L19 14',
  down: 'M5 9L12 16L19 9',
  left: 'M15 5L8 12L15 19',
  right: 'M9 5L16 12L9 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0M16 16L21 21',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  sound: 'M3 11v3M7.5 7v10M12 3v18M16.5 6v12M21 10v4',
  x: 'M5 5l14 14M19 5L5 19',
  menu: 'M3 6H21M3 12H21M3 18H21',
  folder: 'M3 8V4H9L12 7H21V19H3zM3 10H21',
  book: 'M4 4H10L12 6L14 4H20V19H14L12 21L10 19H4ZM12 6V21',
  框架: 'M12 2L22 7.5L12 13L2 7.5zM2 12l10 5.5L22 12M2 16.5L12 22l10-5.5',
  组件库: 'M3 3h7v7H3zM15 3h6v6h-6zM3 14h7v7H3zM14 14h7v7h-7z',
  数据管理: 'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
  跨端: 'M12 17H2V4h16v4M5 21h6M8 17v4M15 10h7v11h-7z',
  运行时: 'M12 2a10 10 0 1 0 .001 0M10 8v8l6-4Z',
  工具库: 'M9 8V4h6v4M2 8h20v12H2zM2 13h20M10 12v3M14 12v3',
  可视化: 'M4 19v-6M10 19V5M16 19V9M22 19V2',
  动画: 'M13 2L4 14h7l-1 8 10-13h-8Z',
  表单: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
  网页编辑器: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  国际化: 'M12 2a10 10 0 1 0 .001 0M2 12h20M12 2q-8 10 0 20q8-10 0-20',
  PWA: 'M6 2h12v20H6ZM11 18h2',
  CSS: 'M4 3h16l-2 17-6 2-6-2zM15 8H9l.5 4h5l-.5 4-2 1-2-1',
  构建: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
  测试: 'M8 3h8M10 3v7l-6 10h16l-6-10V3M8 14h8',
  代码质量: 'M3 5l9-3 9 3v6q-1 7-9 11-8-4-9-11zM8 11l3 3 5-5',
}
</script>

<template>
  <svg
    :width="size ?? 18"
    :height="size ?? 18"
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.35"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="shapes[name]" />
  </svg>
</template>
