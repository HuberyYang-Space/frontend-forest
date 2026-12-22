import type { Resource } from './src/data/resource-types.ts'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import VueRouter from 'vue-router/vite'
import { resourceCategories } from './src/data/resource-categories.ts'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return defineConfig({
    plugins: [
      VueRouter({ dts: 'src/route-map.d.ts', caseSensitive: false }),
      vue(),
      {
        name: 'forest-search',
        resolveId(id) {
          if (id === 'virtual:forest-search')
            return '\0forest-search'
        },
        async load(id) {
          if (id !== '\0forest-search')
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
      },
      vueDevTools(),
      AutoImport({
        imports: ['vue'],
        dtsMode: 'overwrite',
      }),
    ],
    // alias别名设置
    resolve: {
      alias: {
        '~': path.resolve(import.meta.dirname, './src'),
      },
    },
    // 播放器按需加载，提前预构建依赖，避免开发时首次打开触发整页刷新。
    optimizeDeps: {
      include: ['aplayer', 'axios'],
    },
    // 服务设置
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
    // build配置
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
      // 消除打包大小超过500kb警告
      chunkSizeWarningLimit: 2000,
    },
    // css配置
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/styles/variables.scss" as *;',
        },
      },
    },
  })
})
