<script setup lang="ts">
import type { APlayerAudio } from 'aplayer'
import APlayer from 'aplayer'
import { fetchPlaylist } from '~/services/playlist'
import ForestIcon from './ForestIcon.vue'
import SceneNotice from './SceneNotice.vue'
import SeaLoader from './SeaLoader.vue'

const host = useTemplateRef<HTMLElement>('host')
const playlist = useTemplateRef<HTMLElement>('playlist')
const tracks = shallowRef<APlayerAudio[]>([])
const controller = new AbortController()
let player: APlayer | undefined
const index = ref(0)
const track = computed(() => tracks.value[index.value])
const playing = ref(false)
const loading = ref(false)
const audioFailed = ref(false)
const coverFailed = ref(false)
const elapsed = ref(0)
const duration = ref(0)
const lyric = ref('')
function format(value: number) {
  return [
    Math.floor(value / 60),
    Math.floor(value % 60),
  ].map(n => String(n).padStart(2, '0')).join(':')
}
function sync(event?: Event) {
  if (!player)
    return
  // 关闭面板不打断音频。仅跳过高频进度事件，重新打开时同步当前时刻。
  if (event?.type === 'timeupdate' && (document.hidden || !host.value?.closest('dialog[open]')))
    return
  const audio = player.audio
  playing.value = !audio.paused
  duration.value = Number.isFinite(audio.duration)
    ? audio.duration
    : 0
  const time = audio.currentTime
  elapsed.value = time
  const lines = player.lrc.parsed[index.value]
  if (!lines) {
    lyric.value = '等待歌词…'
    return
  }
  // APlayer 按时间升序解析。取最后一条不晚于当前进度的歌词，兼容回拖和同时间戳。
  let lo = 0
  let hi = lines.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (Number(lines[mid][0]) <= time)
      lo = mid + 1
    else
      hi = mid
  }
  lyric.value = lo
    ? lines[lo - 1][1]
    : '♪'
}
function select(n: number) {
  if (!player)
    return
  const target = (n + tracks.value.length) % tracks.value.length
  if (target === index.value && audioFailed.value)
    return retryAudio()
  if (target !== index.value)
    player.list.switch(target)
  player.play()
}
function seek(e: Event) {
  player?.seek((e.target as HTMLInputElement).valueAsNumber)
  sync()
}
function scrollActive() {
  if (!host.value?.closest('dialog[open]'))
    return
  sync()
  const el = playlist.value?.children[index.value] as HTMLElement | undefined
  if (el && playlist.value)
    playlist.value.scrollTop = el.offsetTop - (playlist.value.clientHeight - el.offsetHeight) / 2
}
async function load() {
  if (loading.value || player)
    return
  loading.value = true
  try {
    const audio = await fetchPlaylist(controller.signal)
    if (!audio.length || !host.value || controller.signal.aborted)
      return
    // APlayer 保持单实例并负责音频和歌词时钟，面板只订阅实际播放事件。
    player = new APlayer({
      container: host.value,
      fixed: false,
      lrcType: 3,
      preload: 'metadata',
      audio,
    })
    tracks.value = audio
    player.on('listswitch', ({ index: i }) => {
      // APlayer 会丢弃切歌后才返回的歌词响应，同时留下非数字时间的占位缓存。
      const parsed = player?.lrc.parsed
      if (parsed && typeof parsed[index.value]?.[0]?.[0] !== 'number')
        parsed[index.value] = undefined
      index.value = i
      coverFailed.value = false
      audioFailed.value = false
      elapsed.value = duration.value = 0
      lyric.value = ''
      void nextTick(scrollActive)
    })
    const options = { signal: controller.signal }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && host.value?.closest('dialog[open]'))
        sync()
    }, options)
    for (const name of [
      'timeupdate',
      'durationchange',
      'playing',
      'pause',
      'seeked',
      'loadedmetadata',
    ])
      player.audio.addEventListener(name, sync, options)
    // 接管错误以保留当前曲目，避免库在两秒后自动切歌打断手动重试。
    player.audio.addEventListener(
      'error',
      (event) => {
        event.stopImmediatePropagation()
        if (controller.signal.aborted)
          return
        playing.value = false
        audioFailed.value = true
      },
      true,
    )
    player.audio.addEventListener(
      'playing',
      () => {
        audioFailed.value = false
      },
      options,
    )
    sync()
  }
  finally {
    loading.value = false
  }
}
function retryAudio() {
  audioFailed.value = false
  player?.audio.load()
  player?.play()
}
onMounted(load)
onBeforeUnmount(() => {
  controller.abort()
  player?.destroy()
})
defineExpose({ scrollActive })
</script>

<template>
  <div ref="host" hidden aria-hidden="true" />
  <SeaLoader v-if="loading">
    正在加载歌单…
  </SeaLoader>
  <SceneNotice v-else-if="!tracks.length" art="lost" title="歌单加载失败" description="暂时没能取回歌单，请稍后重试。" retry="重新加载" @retry="load" />
  <template v-else>
    <div class="track" :class="{ on: playing }">
      <div class="record">
        <img v-if="track.cover && !coverFailed" :key="track.cover" :src="track.cover" alt="" @error="coverFailed = true">
        <ForestIcon v-else name="sound" :size="28" />
      </div>
      <div class="song-name">
        <strong>{{ track.name }}</strong>
        <p>{{ track.artist }}</p>
      </div>
      <button id="play" @click="audioFailed ? retryAudio() : player?.toggle()">
        {{ audioFailed ? '重试' : playing ? '暂停' : '播放' }}
      </button>
    </div>
    <div class="seek">
      <span>{{ format(elapsed) }}</span><input
        type="range"
        aria-label="播放进度"
        min="0"
        :max="duration || 1"
        step="0.1"
        :value="elapsed"
        :aria-valuetext="`${format(elapsed)} / ${format(duration)}`"
        :style="{ '--played': `${duration ? Math.min(100, elapsed / duration * 100) : 0}%` }"
        :disabled="!duration"
        @input="seek"
      ><span>{{ format(duration) }}</span>
    </div>
    <div v-if="audioFailed" id="audioFail" role="alert">
      <ForestIcon name="mute" class="mini" /><strong>当前歌曲播放失败</strong>
      <button class="action soft" @click="select(index + 1)">
        下一首
      </button>
    </div>
    <div v-else class="lyric" :title="lyric">
      {{ lyric || '♪' }}
    </div>
    <div class="playlist-head">
      <strong>歌单</strong>
      <button v-for="(label, i) in ['上一首', '下一首']" :key="label" :aria-label="label" @click="select(index + (i ? 1 : -1))">
        <svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path :d="i ? 'M20 5h-2.6v14H20zM16 12 5 4v16Z' : 'M4 5h2.6v14H4zM8 12 19 4v16Z'" /></svg>
      </button>
    </div>
    <div ref="playlist" class="playlist">
      <button v-for="(song, i) in tracks" :key="song.url" :aria-current="i === index" @click="select(i)">
        <span>{{ String(i + 1).padStart(2, '0') }}</span><b :title="song.name">{{ song.name }}</b><small>{{ song.artist }}</small>
      </button>
    </div>
  </template>
</template>

<style>
div.island #audioFail {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 13px;
  background: #fff0d8;
  border-radius: 14px;
  color: #8a4129;
  font-size: 14px;
}
div.island #audioFail strong {
  font-weight: 650;
  margin-right: auto;
}

div.island #audioFail button.action {
  height: 32px;
  padding: 0 12px;
  background: #ffdf55;
  font-size: 13px;
  font-weight: 600;
}
@media (max-width: 665px) {
  div.island #audioFail {
    gap: 5px;
    padding: 9px;
    flex-wrap: wrap;
    font-size: 13px;
  }
  div.island #audioFail button.action {
    padding: 0 8px;
    height: 29px;
  }
}
</style>
