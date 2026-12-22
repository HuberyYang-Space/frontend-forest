<template>
  <div class="shoalLoad" role="status">
    <div class="trio" aria-hidden="true">
      <svg v-for="(color, i) in ['#ff9360', '#ffdd54', '#6be3cb']" :key="color" class="f" :class="`f${i + 1}`" viewBox="0 0 50 48" fill="none" stroke="#102d4b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M48 24Q31 4 9 21L1 14L2 33L10 27Q29 43 48 24Z" :fill="color" stroke-width="3" />
        <path d="M21 18L19 31" fill="none" stroke="#fff9db" stroke-width="5" />
        <circle cx="37" cy="22" r="2.2" fill="#102d4b" stroke="none" />
      </svg>
      <i /><i /><i />
    </div>
    <slot />
  </div>
</template>

<style scoped>
.shoalLoad {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-weight: 700;
  color: #102d4b;
  font-size: 16px;
  min-height: 160px;
}
.trio {
  display: flex;
  align-items: center;
  position: relative;
  padding-right: 9px;
}
.trio .f {
  width: 36px;
  height: 38px;
  animation: finHop 1.55s ease-in-out infinite;
  display: inline-block;
}
.trio .f2 {
  animation-delay: 0.16s;
  width: 40px;
}
.trio .f3 {
  animation-delay: 0.32s;
  width: 32px;
}
.trio i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1.6px solid #60cbe0;
  position: absolute;
  right: 1px;
  top: 9px;
  animation: bubbles 2s ease-in-out infinite;
}
.trio i + i {
  top: 18px;
  right: -4px;
  animation-delay: -0.6s;
  width: 5px;
  height: 5px;
}
.trio i:last-child {
  top: 17px;
  right: 3px;
  animation-delay: -1.1s;
}
@keyframes finHop {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-7px) rotate(-8deg);
  }
}
@keyframes bubbles {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  40% {
    opacity: 0.8;
  }
  to {
    opacity: 0;
    transform: translate(8px, -21px) scale(1);
  }
}

.shoalLoad {
  animation: appear 0.2s 0.18s backwards;
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
@media (max-width: 815px) {
  .trio .f {
    width: 29px;
  }
}
</style>
