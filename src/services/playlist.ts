import type { APlayerAudio } from 'aplayer'
import axios from 'axios'

const endpoint = '/public/v1/music/tracks'
const pageSize = 100
// APlayer 的异步歌词模式会对空地址请求当前页面。
const silentLyric = 'data:text/plain;charset=utf-8,%5B00%3A00.00%5D%E2%99%AA'

function media(value: unknown, directory: string) {
  if (typeof value !== 'string' || !value.startsWith(`https://www.huberyyang.site/${directory}/`))
    return ''
  try {
    const url = new URL(value)
    return url.href === value && !url.search && !url.hash && !/["<>]/.test(value)
      ? value
      : ''
  }
  catch {
    return ''
  }
}

function adapt(row: unknown): APlayerAudio | undefined {
  if (!row || typeof row !== 'object')
    return
  const { title, artist, url, cover, lyricsUrl } = row as Record<string, unknown>
  const audio = media(url, 'audios')
  // APlayer 使用 innerHTML 渲染，不能把不可信的标签带进播放器。
  if (!audio || typeof title !== 'string' || typeof artist !== 'string'
    || !title.trim() || !artist.trim() || /</.test(title + artist)) {
    return
  }
  return {
    artist,
    name: title,
    url: audio,
    cover: media(cover, 'covers'),
    lrc: media(lyricsUrl, 'lrcs') || media(lyricsUrl, 'Ircs') || silentLyric,
  }
}

export async function fetchPlaylist(signal: AbortSignal): Promise<APlayerAudio[]> {
  const tracks = new Map<string, APlayerAudio>()
  let total: number | undefined
  for (let page = 1; !signal.aborted; page++) {
    const response = await axios.get(endpoint, {
      params: { page, pageSize },
      signal,
      timeout: 8000,
    }).catch(() => undefined)
    const data = response?.data
    if (!data || data.page !== page || data.pageSize !== pageSize || !Array.isArray(data.items)
      || !Number.isSafeInteger(data.total) || data.total < 0 || (total !== undefined && total !== data.total)) {
      break
    }
    total = data.total as number
    if (data.items.length !== Math.min(pageSize, total - (page - 1) * pageSize))
      break
    for (const row of data.items) {
      const track = adapt(row)
      if (track && !tracks.has(track.url))
        tracks.set(track.url, track)
    }
    if (page * pageSize >= total)
      break
  }
  return signal.aborted
    ? []
    : Array.from(tracks.values())
}
