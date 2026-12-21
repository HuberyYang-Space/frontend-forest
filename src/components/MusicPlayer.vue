<script setup lang="ts">
import type { APlayerAudio } from 'aplayer'
import APlayer from 'aplayer'
import { fetchPlaylist } from '~/services/playlist'
import ForestIcon from './ForestIcon.vue'

const host = useTemplateRef<HTMLElement>('host')
const playlist = useTemplateRef<HTMLElement>('playlist')
const tracks = shallowRef<APlayerAudio[]>([])
const controller = new AbortController()
let player: APlayer | undefined
const index = ref(0)
const track = computed(() => tracks.value[index.value])
const playing = ref(false)
const loading = ref(false)
const error = ref('')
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
function sync() {
  if (!player)
    return
  const audio = player.audio
  playing.value = !audio.paused
  duration.value = Number.isFinite(audio.duration)
    ? audio.duration
    : 0
  elapsed.value = audio.currentTime
  const lines = player.lrc.parsed[index.value]
  lyric.value = lines ? '♪' : '等待歌词…'
  if (lines) {
    for (let i = lines.length - 1; i >= 0; i--) {
      if (Number(lines[i][0]) <= audio.currentTime) {
        lyric.value = lines[i][1]
        break
      }
    }
  }
}
function select(n: number) {
  if (!player)
    return
  const target = (n + tracks.value.length) % tracks.value.length
  if (target !== index.value)
    player.list.switch(target)
  player.play()
}
function seek(e: Event) {
  player?.seek((e.target as HTMLInputElement).valueAsNumber)
  sync()
}
function scrollActive() {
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
      error.value = ''
      elapsed.value = duration.value = 0
      lyric.value = ''
      void nextTick(scrollActive)
    })
    const options = { signal: controller.signal }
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
        error.value = '音频暂时无法播放，请切歌或重试。'
      },
      true,
    )
    player.audio.addEventListener(
      'playing',
      () => {
        error.value = ''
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
  error.value = ''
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
  <p v-if="loading" role="status">
    正在加载歌单…
  </p>
  <div v-else-if="!tracks.length" role="alert">
    歌单暂时无法加载。<button class="retry" @click="load">
      重试加载歌单
    </button>
  </div>
  <template v-else>
    <div class="track" :class="{ on: playing }">
      <div class="record">
        <img v-if="track.cover && !coverFailed" :key="track.cover" :src="track.cover" alt="" @error="coverFailed = true">
        <ForestIcon v-else name="sound" :size="28" />
      </div>
      <div class="song-name">
        <b>{{ track.name }}</b>
        <p>{{ track.artist }}</p>
      </div>
      <button @click="player?.toggle()">
        {{ playing ? '暂停' : '播放' }}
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
        :disabled="!duration"
        @input="seek"
      ><span>{{ format(duration) }}</span>
    </div>
    <div v-if="error" role="alert">
      {{ error }}<button class="retry" @click="retryAudio">
        重试
      </button>
    </div>
    <div class="lyric" :title="lyric">
      {{ lyric || '♪' }}
    </div>
    <div class="playlist-head">
      <strong>歌单</strong><button @click="select(index - 1)">
        上一首
      </button><button @click="select(index + 1)">
        下一首
      </button>
    </div>
    <div ref="playlist" class="playlist">
      <button v-for="(song, i) in tracks" :key="song.url" :aria-current="i === index" @click="select(i)">
        <span>{{ String(i + 1).padStart(2, '0') }}</span><span :title="song.name">{{ song.name }}</span><small>{{ song.artist }}</small>
      </button>
    </div>
  </template>
</template>

<style scoped>
.island .track button,
.retry {
  font-weight: 700;
  border: var(--edge);
  box-shadow: 0 2px;
  background: var(--accent);
  padding: 6px 14px;
  flex: none;
  border-radius: 25px;
}
.song-name {
  min-width: 0;
  overflow-wrap: anywhere;
}
.record {
  overflow: hidden;
  border: var(--edge);
  flex: none;
}
.record img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.seek,
.playlist-head {
  display: flex;
  gap: 12px;
  align-items: center;
  margin: 18px 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.island .seek input {
  accent-color: #158e88;
  padding: 0;
  cursor: pointer;
}
.island .seek input:focus-visible {
  outline: 2px solid #158e88 !important;
}
.lyric {
  background: #ebfaf6;
  border-radius: 14px;
  color: #126963;
  padding: 13px;
  text-align: center;
  font-size: 14px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.playlist-head strong {
  margin-right: auto;
  font-size: 17px;
}
.playlist {
  position: relative;
  max-height: 220px;
  overflow: auto;
  overscroll-behavior: contain;
}
@media (max-height: 720px) {
  .playlist {
    max-height: 132px;
  }
}
.playlist button {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  min-height: 44px;
  padding: 0 10px;
  gap: 12px;
  font-size: 14px;
  border-radius: 12px;
  text-align: left;
  overflow-wrap: anywhere;
}
.playlist button span:nth-child(2) {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.playlist button:hover {
  background: var(--tint);
}
.playlist [aria-current='true'] {
  background: #ffefab;
}
.playlist small {
  margin-left: auto;
  color: var(--sub);
  flex: none;
}
</style>
