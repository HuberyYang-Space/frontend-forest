<script setup lang="ts">
import ForestIcon from './ForestIcon.vue'

defineProps<{ art: 'chest' | 'seek' | 'search' | 'lost' | 'silent', title: string, description?: string, retry?: string }>()
const emit = defineEmits<{ retry: [] }>()
function retryLoad(event: MouseEvent) {
  // 重试会立即卸载按钮，先把焦点交给仍在弹窗内的输入框或关闭按钮。
  const dialog = (event.currentTarget as HTMLButtonElement).closest('dialog')
  const target = dialog?.querySelector('input') ?? dialog?.querySelector('button')
  target?.focus({ preventScroll: true })
  emit('retry')
}
</script>

<template>
  <div class="settle" :role="retry ? 'alert' : 'status'">
    <svg class="vignette" viewBox="0 0 260 158" fill="none" stroke="#102d4b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <g transform="translate(50 69) scale(0.88)" class="sparkle">
        <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#ffdd54" stroke="none" />
      </g>
      <g transform="translate(215 44) scale(0.92)" class="sparkle">
        <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#ffdd54" stroke="none" />
      </g>
      <g transform="translate(198 87) scale(0.54)" class="sparkle">
        <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#57e0d8" stroke="none" />
      </g>
      <circle cx="65" cy="97" r="5" fill="#cefbff" stroke="#48b6ce" stroke-width="2.5" />
      <circle cx="210" cy="105" r="8" fill="#d2fff9" stroke="#5fc9d6" stroke-width="2.5" />
      <circle cx="221" cy="89" r="3" fill="#8ce3ee" stroke="none" />
      <path d="M20 133Q45 120 72 131T125 130T180 131T239 130Q224 148 135 148Q36 148 20 133" fill="#87ebe5" stroke="none" />
      <path d="M28 133H43M209 129H238M94 148H146M67 147H76M171 141H198" fill="none" stroke="#1ba3b9" stroke-width="3" />
      <g class="buoy">
        <g v-if="art === 'chest'">
          <path d="M79 96L67 53Q66 40 79 39L160 33Q174 32 178 47L185 94Z" fill="#f39541" />
          <path d="M87 84L77 51L164 44L172 79Z" fill="#8a5033" />
          <path d="M79 91L106 74L185 79L169 99Z" fill="#ffdb6e" />
          <path d="M80 94L101 81L178 85L163 101Z" fill="#513725" />
          <path d="M78 90L166 96L183 80V125L166 138L78 132Z" fill="#cf652e" />
          <path d="M78 91L166 97V138L78 132Z" fill="#ff9b46" />
          <path d="M77 100L164 106M77 120L164 126M164 108L183 96" fill="none" />
          <path d="M85 91L96 92V134H85ZM144 96H155V137L144 136Z" fill="#ffdd54" />
          <path d="M113 97H132V115H113Z" fill="#ffdd54" />
          <circle cx="123" cy="105" r="1" fill="#102d4b" />
          <g transform="translate(127 15)" class="drift">
            <path d="M-5 20C-16-7 19-4 10 9L3 16V21" fill="none" stroke-width="5" stroke="#ffdc55" />
            <circle cx="3" cy="32" r="2" fill="#ffdd54" stroke="none" />
          </g>
        </g>
        <g v-else-if="art === 'silent'">
          <g transform="translate(125 78)">
            <circle cx="0" cy="0" r="57" fill="#102d4b" />
            <circle cx="0" cy="0" r="48" fill="none" stroke="#365982" stroke-width="2" />
            <circle cx="0" cy="0" r="43" fill="none" stroke="#365982" stroke-width="2" />
            <circle cx="0" cy="0" r="38" fill="none" stroke="#365982" stroke-width="2" />
            <path d="M-42-19Q-33-39-12-44M37 28L29 36" fill="none" stroke="#7297b8" stroke-width="6" />
            <circle cx="0" cy="0" r="24" fill="#ff6446" />
            <circle cx="0" cy="0" r="8" fill="#fffbea" />
          </g>
          <g transform="translate(170 104)">
            <circle cx="0" cy="0" r="28" fill="#ffdd54" />
            <path d="M-11-10L11 12M11-10L-11 12" fill="none" stroke-width="6" />
          </g>
        </g>
        <g v-else>
          <path d="M80 132Q65 131 77 115L88 103Q66 106 83 88L97 73Q80 76 97 61L117 39Q124 32 132 41L161 66Q167 75 152 74L169 91Q182 108 162 104L180 122Q187 137 167 135Z" fill="#24c87b" />
          <path d="M91 90L101 71L95 70L122 43L159 69L149 73L163 88Q146 80 136 91Q117 84 110 93Z" fill="#9ce962" stroke="none" />
          <g transform="translate(88 52) rotate(-12)">
            <path d="M2-4Q-25-33 24-39C70-44 78-16 55-5L52 4H5Z" fill="#fffbea" />
            <path d="M1-7Q31-15 57-6L67 1Q46 7 3 5Z" fill="#285488" />
            <path d="M4-8Q28-15 53-8" fill="none" stroke="#ffc640" stroke-width="3" />
            <circle cx="27" cy="-30" r="3" fill="#ffdd54" stroke-width="3" />
            <path d="M27-28V-17M20-23Q27-13 34-23" fill="none" stroke-width="3" />
          </g>
          <circle cx="111" cy="77" r="4" fill="#102d4b" stroke="none" />
          <circle cx="143" cy="76" r="4" fill="#102d4b" stroke="none" />
          <circle cx="99" cy="86" r="5" fill="#ff987a" stroke="none" />
          <path d="M123 85q5 5 10-1" fill="none" stroke-width="3" />
          <g v-if="art === 'seek'">
            <g transform="rotate(-14)" class="spy">
              <path d="M136 72H157V82H136Z" fill="#ffdd54" />
              <path d="M150 69L202 64V91L150 85Z" fill="#ffb633" />
              <path d="M167 68V86M188 67V89" fill="none" />
              <path d="M191 60H207V94H191Z" fill="#ffdd54" />
              <path d="M208 60C222 61 222 96 208 94C196 93 196 61 208 60" fill="#69dbe9" />
              <path d="M207 67L205 74" fill="none" stroke="white" />
              <circle cx="160" cy="92" r="9" fill="#36da89" />
            </g>
          </g>
          <g v-else-if="art === 'search'">
            <path d="M136 95L159 84L188 91V131L158 125L135 135L109 128V88Z" fill="#fffbea" />
            <path d="M135 96V134M158 87V124" fill="none" stroke-width="2.5" />
            <path d="M116 109Q124 104 130 113T149 107T170 107" fill="none" stroke-dasharray="3 5" stroke-width="2" />
            <path d="M170 99L179 108M179 99L170 108" fill="none" stroke="#f45641" />
            <circle cx="109" cy="113" r="8" fill="#27d17f" />
            <circle cx="187" cy="116" r="8" fill="#27d17f" />
          </g>
          <g v-else>
            <g transform="translate(154 108) scale(.72)">
              <path d="M3-8V-47L48-57V-18M3-33L48-43" fill="none" stroke-width="8" />
              <path d="M3-11C-17-24-38 4-16 7Q3 8 3-11M48-21C28-34 8-6 30-3Q48-2 48-21" fill="#ffdd54" />
            </g>
            <path d="M135 66L174 109" fill="none" stroke="#fb5947" stroke-width="7" />
          </g>
        </g>
      </g>
      <path d="M53 133q15-5 32 0t33 0M130 135q14-5 31 0t34-2" fill="none" stroke="#22babc" stroke-width="5" />
    </svg>
    <strong>{{ title }}</strong>
    <div v-if="description">
      {{ description }}
    </div>
    <button v-if="retry" class="action" @click="retryLoad">
      <ForestIcon name="retry" class="mini" />{{ retry }}
    </button>
    <slot v-else />
  </div>
</template>
