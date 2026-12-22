import assert from 'node:assert/strict'
import { test } from 'node:test'
import axios from 'axios'
import { loadConfigFromFile } from 'vite'
import { fetchPlaylist } from '../src/services/playlist.ts'

const url = 'https://www.huberyyang.site'
function track(i) {
  return {
    id: i.toString(16).padStart(64, '0'),
    artist: '周杰伦',
    title: `海风-${i}`,
    url: `${url}/audios/A/a%20%25%23%3F-${i}.flac`,
    cover: `${url}/covers/a.jpg`,
    lyricsUrl: `${url}/lrcs/${i}.lrc`,
  }
}

test('开发服务器独立代理公开曲库，不再转发旧 API', async () => {
  const { config } = await loadConfigFromFile({ command: 'serve', mode: 'development' })
  const proxy = config.server.proxy
  assert.deepEqual(proxy?.['/public/v1/music/'], {
    target: 'https://forest.huberyyang.site',
    changeOrigin: true,
  })
  assert.equal(proxy['/api'], undefined)
})

test('只按页请求已发布曲目，首曲和特殊字符地址不变', async (t) => {
  const signal = new AbortController().signal
  const requests = []
  t.mock.method(axios, 'get', async (endpoint, options) => {
    requests.push([
      endpoint,
      options.params,
      options.signal === signal,
      options.timeout,
    ])
    const page = options.params.page
    const items = page === 1
      ? Array.from({ length: 100 }, (_, i) => track(i))
      : [
          track(100),
        ]
    return {
      data: {
        page,
        pageSize: 100,
        total: 101,
        items,
      },
    }
  })
  const list = await fetchPlaylist(signal)
  assert.equal(list.length, 101)
  assert.deepEqual(requests, [1, 2].map(page => [
    '/public/v1/music/tracks',
    { page, pageSize: 100 },
    true,
    8000,
  ]))
  assert.deepEqual(list[0], {
    name: '海风-0',
    artist: '周杰伦',
    url: track(0).url,
    cover: track(0).cover,
    lrc: track(0).lyricsUrl,
  })
  assert.equal(list.at(-1).name, '海风-100')
})

test('过滤错误来源、重复和危险标题，缺歌词仍可播放', async (t) => {
  const items = [
    {
      ...track(0),
      lyricsUrl: undefined,
      cover: '',
    },
    track(0),
    {
      ...track(1),
      title: '<img>',
    },
    {
      ...track(2),
      url: 'https://example.com/audios/x.flac',
    },
    {
      ...track(3),
      artist: '<svg>',
    },
    null,
    track(4),
  ]
  t.mock.method(axios, 'get', async () => ({
    data: {
      items,
      page: 1,
      pageSize: 100,
      total: items.length,
    },
  }))
  const result = await fetchPlaylist(new AbortController().signal)
  assert.deepEqual(result.map(row => row.name), ['海风-0', '海风-4'])
  assert.match(result[0].lrc, /^data:text\/plain/)
})

test('后页失败保留已取得曲目，取消时不再交付', async (t) => {
  const controller = new AbortController()
  const items = Array.from({ length: 100 }, (_, i) => track(i))
  t.mock.method(axios, 'get', async (_, { params }) => {
    if (params.page !== 1)
      throw new Error('offline')
    return {
      data: {
        items,
        page: 1,
        pageSize: 100,
        total: 200,
      },
    }
  })
  assert.equal((await fetchPlaylist(controller.signal)).length, 100)
  controller.abort()
  assert.deepEqual(await fetchPlaylist(controller.signal), [])
})
