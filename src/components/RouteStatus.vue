<script setup lang="ts">
import { useRouter } from 'vue-router'
import { recoverNavigation, retryLocation } from '~/navigation'
import ForestIcon from './ForestIcon.vue'
import HarborShell from './HarborShell.vue'

defineProps<{ status: 404 | 500 }>()
const router = useRouter()
const pending = ref(false)
async function retry() {
  pending.value = true
  try {
    await recoverNavigation(router, retryLocation(router))
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <HarborShell :status="status">
    <template #hero>
      <div v-if="status === 500" aria-hidden="true" class="drizzle">
        <b v-for="i in 50" :key="i" :style="{ left: `${((i - 1) * 7.13) % 113}%`, top: `${((i - 1) * 17.3) % 92}%`, animationDelay: `${-((i - 1) * 1.42 % 3)}s` }" />
      </div>
      <section id="errorText" role="main">
        <div class="digitsWrap">
          <svg class="digits" viewBox="0 0 520 205" fill="none" stroke="#102d4b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <g transform="translate(260 100)">
              <g transform="translate(-226 3) scale(1.12)" class="sparkle">
                <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fffbea" stroke="none" />
              </g>
              <g transform="translate(211 -52) scale(0.88)" class="sparkle">
                <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fffbea" stroke="none" />
              </g>
              <g transform="translate(230 50) scale(0.92)" class="sparkle">
                <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#ffdd54" stroke="none" />
              </g>
              <g transform="translate(-197 -74) scale(0.91)" class="sparkle">
                <path d="M0-12Q0-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#ffdd54" stroke="none" />
              </g>
            </g>
            <g v-if="status === 404">
              <g transform="translate(106 99) rotate(-8)">
                <path d="M-1-66H42V9H60V39H42V69H8V39H-58V9ZM8-25L-21 9H8Z" fill="#102d4b" stroke-width="15" transform="translate(0 7)" fill-rule="evenodd" />
                <path d="M-1-66H42V9H60V39H42V69H8V39H-58V9ZM8-25L-21 9H8Z" fill="#fffbea" stroke-width="9" fill-rule="evenodd" />
              </g>
              <g transform="translate(260 104)">
                <circle cx="0" cy="6" r="72" fill="#102d4b" />
                <circle cx="0" cy="0" r="72" fill="#102d4b" />
                <circle cx="0" cy="0" r="66" fill="#fffbea" />
                <circle cx="0" cy="0" r="49" fill="none" stroke="#d4eaee" stroke-width="30" />
                <circle cx="0" cy="0" r="51" fill="none" stroke="#fffdf1" stroke-width="27" />
                <g transform="rotate(12)">
                  <path d="M-19-61Q0-67 19-61L10-36Q0-39-10-36Z" fill="#ff6446" stroke="none" />
                </g>
                <g transform="rotate(102)">
                  <path d="M-19-61Q0-67 19-61L10-36Q0-39-10-36Z" fill="#ff6446" stroke="none" />
                </g>
                <g transform="rotate(192)">
                  <path d="M-19-61Q0-67 19-61L10-36Q0-39-10-36Z" fill="#ff6446" stroke="none" />
                </g>
                <g transform="rotate(282)">
                  <path d="M-19-61Q0-67 19-61L10-36Q0-39-10-36Z" fill="#ff6446" stroke="none" />
                </g>
                <circle cx="0" cy="0" r="36" fill="#81e0ef" />
                <path d="M-49-15Q-46-26-39-32" fill="none" stroke="white" stroke-width="5" />
                <circle cx="0" cy="0" r="32" fill="#3299c7" />
                <path d="M-28 9Q-11 2 0 8T29 6Q18 30-1 30Q-21 30-28 9" fill="#55eadc" stroke="none" />
                <path d="M-20-10Q-12-24 0-23" fill="none" stroke="#dafcff" stroke-width="5" />
              </g>
              <g transform="translate(413 97) rotate(7)">
                <path d="M-1-66H42V9H60V39H42V69H8V39H-58V9ZM8-25L-21 9H8Z" fill="#102d4b" stroke-width="15" transform="translate(0 7)" fill-rule="evenodd" />
                <path d="M-1-66H42V9H60V39H42V69H8V39H-58V9ZM8-25L-21 9H8Z" fill="#ffdd54" stroke-width="9" fill-rule="evenodd" />
              </g>
            </g>
            <g v-else>
              <g transform="translate(110 101) rotate(-7)">
                <path d="M-47-67H47V-35H-16L-18-15C19-30 57-13 56 24C54 79-22 87-60 55L-43 27C-15 48 18 43 18 24C18 7-3 5-24 15L-52 4Z" fill="#102d4b" stroke-width="15" transform="translate(0 7)" fill-rule="evenodd" />
                <path d="M-47-67H47V-35H-16L-18-15C19-30 57-13 56 24C54 79-22 87-60 55L-43 27C-15 48 18 43 18 24C18 7-3 5-24 15L-52 4Z" fill="#fffbea" stroke-width="9" fill-rule="evenodd" />
              </g>
              <g transform="translate(260 102)" class="cog">
                <g transform="rotate(0)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(36)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(72)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(108)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(144)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(180)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(216)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(252)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(288)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <g transform="rotate(324)">
                  <path d="M-12 -48L-11-74H11L12-48" fill="#ffdd54" stroke-width="8" />
                </g>
                <circle cx="0" cy="0" r="58" fill="#ffdd54" stroke-width="8" />
                <g transform="rotate(0)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(36)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(72)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(108)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(144)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(180)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(216)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(252)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(288)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <g transform="rotate(324)">
                  <path d="M-9 -46L-8-69H8L9-46" fill="#ffdd54" stroke="none" />
                </g>
                <circle cx="0" cy="0" r="34" fill="#2d527e" stroke-width="7" />
                <path d="M-21 1Q-17 -19 0-20" fill="none" stroke="#5782ab" stroke-width="6" />
              </g>
              <g transform="translate(406 102) rotate(8)">
                <path d="M-58 0Q-58-70 0-70Q58-70 58 0Q58 70 0 70Q-58 70-58 0ZM-23 0Q-23 38 0 38Q23 38 23 0Q23-38 0-38Q-23-38-23 0Z" fill="#102d4b" stroke-width="15" transform="translate(0 7)" fill-rule="evenodd" />
                <path d="M-58 0Q-58-70 0-70Q58-70 58 0Q58 70 0 70Q-58 70-58 0ZM-23 0Q-23 38 0 38Q23 38 23 0Q23-38 0-38Q-23-38-23 0Z" fill="#fffbea" stroke-width="9" fill-rule="evenodd" />
              </g>
              <g transform="translate(411 110) rotate(13)" class="bolt">
                <path d="M-12-14L8-40H18L8-10H27L-14 35L-6 7H-26Z" fill="#ffdd54" stroke-width="5" />
              </g>
            </g>
          </svg>
        </div>
        <h1 :aria-label="status === 500 ? '500 灯塔信号中断了' : '404 哎呀，页面走丢了'">
          {{ status === 500 ? '灯塔信号中断了' : '哎呀，页面走丢了' }}
        </h1>
        <p v-if="status === 500">
          服务暂时不可用，请稍后再试。
        </p>
        <div class="actions">
          <button v-if="status === 500" class="action" :disabled="pending" @click="retry">
            <ForestIcon name="retry" class="mini" />{{ pending ? '正在重试…' : '重新尝试' }}
          </button>
          <button class="action" :class="{ ghost: status === 500 }" @click="recoverNavigation(router, '/')">
            <ForestIcon name="home" class="mini" />返回首页
          </button>
        </div>
      </section>
    </template>
  </HarborShell>
</template>

<style>
div.island.err {
  height: 100svh;
  overflow: hidden;
}
.island.err #balloon,
.island.storm #birds {
  display: none;
}
.island.err #errorText {
  position: absolute;
  z-index: 7;
  top: max(82px, 12svh);
  width: 100%;
  text-align: center;
  pointer-events: none;
  color: #102d4b;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.island.err.night #errorText {
  color: #fffdf0;
  text-shadow: 0 2px #14386765;
}
.digitsWrap {
  width: min(58vw, 53svh, 570px);
  animation: arrive 0.65s cubic-bezier(0.23, 0.9, 0.22, 1.17) both;
}
.digits {
  display: block;
  width: 100%;
  overflow: visible;
  animation: buoy 4s ease-in-out infinite;
}
#errorText h1 {
  color: inherit;
  -webkit-text-stroke: 0;
  text-shadow: inherit;
  transform: none;
  margin: 1.4svh 0 0;
  font-size: clamp(22px, min(3vw, 4.3svh), 42px);
  letter-spacing: 0.05em;
  font-weight: 900;
  line-height: 1.28;
}
#errorText p {
  margin: 1.2svh 0 0;
  font-size: clamp(15px, 2svh, 21px);
  font-weight: 550;
  letter-spacing: 0.035em;
  line-height: 1.5;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 3svh;
  pointer-events: auto;
}
div.island .actions .action {
  font-size: clamp(15px, 2svh, 19px);
  height: clamp(44px, 6.2svh, 62px);
  padding-inline: min(2vw, 34px);
  border-width: 2.4px;
}
div.island button.action.ghost {
  background: #fffdf2;
}
.cog {
  transform-origin: 260px 102px;
  animation: gear 6s ease-in-out infinite;
}
.bolt {
  animation: litBolt 3s ease infinite;
}
.drizzle {
  position: absolute;
  width: 100%;
  height: 75vh;
  inset: 0;
  pointer-events: none;
  mask-image: linear-gradient(90deg, black, transparent 37%, transparent 62%, black);
  overflow: hidden;
}
.drizzle b {
  position: absolute;
  width: 2px;
  height: 15px;
  border-radius: 4px;
  opacity: 0;
  animation: dropIt 2.4s linear infinite;
  background: #e9ffff;
}
@keyframes gear {
  0%,
  20% {
    rotate: 0deg;
  }
  34%,
  58% {
    rotate: 36deg;
  }
  78%,
  100% {
    rotate: 72deg;
  }
}
@keyframes dropIt {
  0% {
    transform: translate(22px, -42px) rotate(18deg);
  }
  25% {
    opacity: 0.48;
  }
  100% {
    transform: translate(-41px, 155px) rotate(18deg);
  }
}
@media (max-width: 665px) {
  .island.err #errorText {
    top: max(22svh, 80px);
  }
  .digitsWrap {
    width: min(78vw, 38svh);
  }
  .actions {
    gap: 10px;
  }
  div.island .actions .action {
    padding-inline: 18px;
  }
  div.island .actions {
    margin-top: 2svh;
  }
}
@media (max-height: 650px) {
  .island.err #errorText {
    top: 70px;
  }
  .digitsWrap {
    width: min(62vw, 42svh);
  }
  .actions {
    margin-top: 1.8svh;
  }
}
@media (max-height: 460px) {
  .island.err #errorText {
    top: 60px;
  }
  .digitsWrap {
    width: 35svh;
  }
  #errorText p {
    display: none;
  }
  #errorText h1 {
    font-size: 19px;
  }
  .island.err .actions button.action {
    height: 35px;
    font-size: 14px;
  }
}
</style>
