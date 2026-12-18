<script setup lang="ts">
import { closeDialog, openDialog } from './dialog'
import ForestIcon from './ForestIcon.vue'

defineProps<{ title: string }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
function close() {
  if (dialog.value)
    closeDialog(dialog.value)
}
function open() {
  if (dialog.value)
    openDialog(dialog.value)
}
onBeforeUnmount(close)
defineExpose({ open, close })
</script>

<template>
  <dialog ref="dialog" :aria-label="title" @click.self="close">
    <div class="box">
      <div class="modalHead">
        <strong>{{ title }}</strong><button aria-label="关闭" @click="close">
          <ForestIcon name="x" :size="20" />
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
