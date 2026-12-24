import type { Plugin } from 'vite'
import type { Resource } from './src/data/resource-types.ts'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import VueRouter from 'vue-router/vite'
import { pwa } from './scripts/pwa.ts'
import { resourceCategories } from './src/data/resource-categories.ts'

function isHomeModule(id: string) {
  return id.endsWith('/src/pages/index.vue') || id.endsWith('/src/components/HarborShell.vue')
}

const homePreload: Plugin = {
  name: 'forest-entry',
  apply: 'build',
  transformIndexHtml(_, { bundle }) {
    // 先取回首页和共用场景，仍由路由按原顺序执行，保持入口样式轻量。
    const files = Object.values(bundle ?? {}).flatMap((chunk) => {
      if (chunk.type !== 'chunk' || chunk.isEntry || !chunk.moduleIds.some(isHomeModule))
        return []
      return [
        chunk.fileName,
        ...chunk.viteMetadata?.importedCss ?? [],
      ]
    })
    return [
      {
        tag: 'script',
        // 放在阻塞渲染的入口样式之前，避免预加载也被它阻塞。
        injectTo: 'head-prepend',
        children: `if(location.pathname==='/' && (!location.hash || location.hash==='#/')){
              for(const file of ${JSON.stringify(files)}){
                const link=document.createElement('link'), css=file.endsWith('.css')
                link.rel=css?'preload':'modulepreload'
                link.as=css?'style':'script'
                link.crossOrigin=''
                link.href='/'+file
                document.head.append(link)
              }
            }`,
      },
    ]
  },
}

function searchIndex(mode: string): Plugin {
  const resolvedId = '\0forest-search'
  return {
    name: 'forest-search',
    resolveId(id) {
      if (id === 'virtual:forest-search')
        return resolvedId
    },
    async load(id) {
      if (id !== resolvedId)
        return
      // 索引和分类共享数据源，检索时无需请求所有分类分包。
      const groups = await Promise.all(
        resourceCategories.map(async ({ id: key, label }) => {
          const file = path.resolve(import.meta.dirname, 'src/data/resource-categories', `${key}.ts`)
          this.addWatchFile(file)
          const url = pathToFileURL(file)
          if (mode === 'development')
            url.searchParams.set('t', String(Date.now()))
          const { default: rows }: { default: Resource[] } = await import(url.href)
          return rows.map(({ title, content, iconUrl, url }) => [
            title,
            content,
            iconUrl,
            url.zh || url.en,
            label,
          ])
        }),
      )
      return `export default ${JSON.stringify(groups.flat())}`
    },
  }
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      pwa(),
      VueRouter({ dts: 'src/route-map.d.ts', caseSensitive: false }),
      vue(),
      homePreload,
      searchIndex(mode),
      vueDevTools(),
      AutoImport({
        imports: ['vue'],
        dtsMode: 'overwrite',
      }),
    ],
    resolve: {
      alias: {
        '~': path.resolve(import.meta.dirname, './src'),
      },
    },
    // 播放器按需加载，提前预构建依赖，避免开发时首次打开触发整页刷新。
    optimizeDeps: {
      include: ['aplayer', 'axios'],
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      open: false,
      proxy: {
        '/public/v1/music/': {
          target: 'https://forest.huberyyang.site',
          changeOrigin: true,
        },
      },
    },
    build: {
      target: [
        'es2020',
        'edge88',
        'firefox78',
        'chrome87',
        'safari14',
      ],
      rolldownOptions: {
        output: {
          minify: {
            compress: {
              dropConsole: true,
              dropDebugger: true,
            },
          },
        },
      },
      reportCompressedSize: false,
      chunkSizeWarningLimit: 2000,
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/styles/variables.scss" as *;',
        },
      },
    },
  }
})
