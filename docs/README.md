# 前端森林 · Codex 协作入口

前端森林是面向日常开发的前端资源导航，收录框架、工具及其官方文档，方便按需查找和打开。项目由 Codex 协作维护，方案、决策、进度和会话交接统一记录在 `docs/`。

## 珊瑚海驿站

[融合定稿](designs/2026-12-18/harbor/index.html)和[分阶段验收](plans/2026-12-18-coral-harbor.md)记录本轮重构的交互、实现和测试结果。2026-12-18，`6fb231a` 已通过[生产发布验收](plans/2026-12-18-coral-harbor.md#生产发布验收)。运行 `pnpm dev` 预览，执行 `pnpm build` 后可用本机 Chrome 运行 `pnpm test:browser`。FF-07 和 FF-10 继续暂缓。

## 公开曲库迁移

2026-12-21 在 `codex/p5-public-music` 接入同源 `/public/v1/music/tracks`。打开播放器后才查歌单，每页 100 首。保留原首曲、缺词占位和翻页失败前的可播部分。运行 `pnpm test`（17 项）、`pnpm lint`、`pnpm build`、`pnpm test:browser` 通过。隔离 Chrome 本地构建接入真实 CDN，核对 37 首、播放、封面、歌词、拖动和切歌通过。同日已发布 `68289bf`，453 个文件与构建一致。同机隔离副本用原脚本发布、回退后逐文件比对通过。线上初始 0 次曲库请求，打开播放器 1 次查询，37 首同序，首曲播放、封面、歌词、拖动后续播和下一首通过。拖动时 Chrome 取消旧媒体请求，未阻断续播。保留旧版和旧接口供回退。

### 2026-12-21 正式分支整合

将 `4b3e15a` 之后的公开曲库改动沿原历史纳入 `dev` 和 `main`。接入代码沿用已上线的 `68289bf`，`d4ebb02` 及本次交接只补充文档。末次文档提交使用 `[skip ci]` 避免重复发布，保留原发布工作流和回退入口。后续改动从已整合的分支接续。归档音乐站仍需旧服务。

- 以锁文件相同的已安装依赖在隔离目录运行 `node --test tests/*.test.mjs`、`eslint .`、`vue-tsc` 和 `vite build`，17 项通过，453 个公开文件的相对路径和内容摘要与生产一致。
- 部署脚本未改。macOS 缺少 Linux 的 `renameat2`，直接运行部署单测时 3 项报错。仅在测试进程中改用 macOS 原子交换，9 项通过。原脚本在 [Linux 发布记录](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/50258225818)中通过。浏览器交互沿用上方同版验收。

## 待办追踪

[项目待办](TODO.md)集中追踪依赖升级、项目审查和资源链接更新。每项通过固定编号关联后续方案、进度和验收记录。

[FF-08 / FF-09 生产发布验收](plans/2026-11-16-tabs-scroll-and-icon-storage.md#生产发布验收)记录标签原位切换、搜索图标本地化与关联后端图标上传清理。前端 `646a19f`、后端 `e2575c2` 已发布并通过现网回归，456 个公开文件与构建一致。用户再次确认后，26 个精确旧云图标及对应备份已删除，CDN 刷新后旧 URL 全部返回 404；411 个资源图标、三个搜索图标及播放器回归通过。[云对象删除验收](plans/2026-11-16-tabs-scroll-and-icon-storage.md#旧云对象删除验收)记录最终结果。后端旧发布流程改造另列 [FF-10](TODO.md#ff-10-改造关联后端发布流程)。

[FF-05 按需加载改造](plans/2026-11-13-ff-05-category-tabs-and-lazy-loading.md#生产发布验收)已完成生产发布及验收，包含用户批准的 ElImage 最小 pnpm 补丁。外部音频播放观察项经用户确认另列为 [FF-06](TODO.md#ff-06-核验外部音频播放)。

[FF-06 诊断与修复计划](plans/2026-11-13-ff-06-media-playback.md)已完成，空间白名单修复已生效，77 项冷/热缓存、线上 37 首播放与歌词同步、封面及断网恢复验收通过，无需重部署前端。用户已确认将原生控制台的传输稳定性观察另列 [FF-07](TODO.md#ff-07-核验媒体传输稳定性)，保留证据供后续排查。

## 当前资源目录

本次重构保留 16 类、411 项和 471 个语言入口。名称及数量见[分类元数据](../src/data/resource-categories.ts)，正文见[分类资源目录](../src/data/resource-categories/)。目录只挂载当前分类，保留分包和重试，使用原生按钮、图片懒加载及卡片和列表两种视图。Element Plus 和 ElImage 补丁已移除。

以下为历史发布记录。[FF-05 验收记录](plans/2026-11-13-ff-05-category-tabs-and-lazy-loading.md#实施与验收)记录分包、异步状态、浏览器及发布包证据。[生产发布验收](plans/2026-11-13-ff-05-category-tabs-and-lazy-loading.md#生产发布验收)记录提交、Actions、现网及回滚核对。

2026-11-12 的 FF-03 历史版本按四类发布 411 项资源：框架与生态 273 项、打包/构建工具 36 项、CSS 相关 51 项、测试与代码质量 51 项。版本、维护状态、语言入口、采用证据、图标来源及暂缓项见 [FF-03 核验记录](ff-03-resource-audit.md)，实施过程见 [FF-03 计划](plans/2026-11-12-ff-03-resource-audit-and-expansion.md)。

## 开发环境复核

### 2026-12-18 · 珊瑚海上线后的依赖清理

- 移除 `unplugin-vue-components`、Vite 注册与生成的 `components.d.ts`。业务组件均显式导入，路由组件由 Vue Router 提供。单独移除后 453 个构建文件逐字节相同。保留仍在使用的 Vue API 自动导入、Sass、Axios 和开发调试工具。
- 升级 12 项直接依赖及 pnpm 12.29.0，按上游范围刷新传递依赖。应用锁文件的包版本条目从 702 降至 642，移除已失效的 `semver@6.3.1` 信任豁免。Vue Router 显式保留不区分大小写的既有行为。CI 改用 `pnpm/setup@v3.2.0`，继续使用 Node LTS。
- 本轮对照 npm 的 latest 标签和发布时间。保留 24 小时冷却期，Vue 3.5.47、Vue Router 5.7.2、@vitejs/plugin-vue 6.1.1 和 playwright-core 1.66.0 分别低于 3.5.48、5.7.5、6.1.2 和 1.66.1。按确认保留 TypeScript 6.0.3。Sass Embedded 2.1.0 试装时触发 Vite 8.4.4 的 `^1.70.0` 同伴依赖冲突，采用 1.109.0。
- macOS、Node 26.15.1 从空目录执行 `pnpm install --frozen-lockfile --offline`，1,699 个链接均有效。通过 `pnpm peers check`、`pnpm dedupe --check`、`pnpm test`（14/14）、`pnpm lint`、`CHOKIDAR_USEPOLLING=true pnpm build --outDir <临时目录>`、`pnpm test:browser <临时目录>`、提交消息正反例及开发模式搜索和 404 返回。
- Chrome 1440×900 和模拟触控 390×844 的昼夜、目录稳定画面与升级前逐像素一致。404 在进度条结束后同帧复测，RGB 单通道最大差值为 1，旧版本重复采样也有同量级波动。四份构建 CSS 摘要保持一致。

### 重构前基线

2026-12-18，`dev` 快进至 `main` 已发布的 `c03b4aa`，两处 Node.js LTS 配置改动与该提交一致。[Deploy #38](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/48496339271) 的冻结安装、构建、Linux 发布测试和部署均通过。

本机旧工作树遗留的依赖链接导致测试找不到 `vue` 和 `typescript`，增量安装后构建仍找不到 `@vue/shared`。移出旧 `node_modules` 后执行 `pnpm install --frozen-lockfile --ignore-scripts`，1,823 个链接均有效，锁文件未变。macOS 上使用 Node.js 26.15.1 和 pnpm 12.18.0，`node --test tests/*.test.mjs` 通过 19 项，`eslint .`、`vue-tsc` 和 `pnpm build --outDir <临时目录>` 通过，生成 456 个文件。沙箱内默认监听仍可遇到 `EMFILE`，启用 `CHOKIDAR_USEPOLLING=true` 后构建通过。

## 接手基线

2026-11-10 核对了 `dev` 分支的 `4643e35`。

- 站点使用 Vue、TypeScript、Vite 和 Element Plus，构建为静态站点。部署流程见 [GitHub Actions](../.github/workflows/deploy.yml)。
- 接手时资源清单收录 27 项资源，分为「框架与生态」和「打包/构建工具」；[当前资源目录](../src/data/resource-categories/)的规模见上节。[现有搜索](../src/components/BaseSearchEngine.vue)会打开外部搜索引擎。
- 接手时用现有依赖执行 `eslint .` 和 `vue-tsc` 均通过。隔离副本的默认构建报文件监听 `EMFILE`，启用 `CHOKIDAR_USEPOLLING=true` 后成功生成 `dist/index.html`。
