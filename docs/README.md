# 前端森林 · Codex 协作入口

前端森林是面向日常开发的前端资源导航，收录框架、工具及其官方文档，方便按需查找和打开。项目由 Codex 协作维护，方案、决策、进度和会话交接统一记录在 `docs/`。

## 工作室协作共识

创始人已明确将前端森林纳入 HuberyYang Studio 主题项目。前端森林承担专业知识整理与交互作品展示，由品牌内容部主责，产研协作。**本项目今后的全部协作均受工作室统一管理**，包括日常维护、内容更新、设计研发、发布与复盘。

- 每次开工读完本入口后，从本机 `~/.codex/project-memories/README.md` 的 `influence-ops` 项进入工作室统一接续入口。按任务核对现行章程、项目登记、相关决定与进度，确认目标、权限和验收条件。简单事项只查相关内容。
- 总部维护共同决策与职责分工。本工程保留源码、设计稿、验证和发布记录。涉及跨项目协作时，按总部流程明确负责人和交接结果，只共享获准的必要信息。
- 纳入管理不自动授予发布、对外联络或资金操作等权限。总部资料暂不可用时，说明缺失信息及影响，仅暂停依赖该信息的动作。

## 资源链接巡检

手动运行 `pnpm check:links`。[巡检脚本](../scripts/check-resource-links.mjs)直接读取分类列表中的中英文入口，去掉锚点后去重，跟随重定向。最多并发检查 12 个域名，同域名串行。单次请求限时 10 秒，网络错误、408 和 5xx 重试一次。只检查 HTTP 响应，页面内容和锚点仍需人工确认。

404、410、持续 5xx 或域名解析不到（`ENOTFOUND`）列为异常，退出码为 1。限流、访问受限、证书错误和超时等列为待核验，仅有待核验时退出码为 0。改动配置前请用浏览器复核。

2026-12-23，Node.js 26.15.1 下 `pnpm lint`、`pnpm test`（25 项）通过。离线样例验证并发、重试、分组和退出码，本地 HTTP 服务验证跳转及锚点去重。`pnpm check:links` 首轮实测 16 类、411 项、470 个地址，467 个正常，SolidStart 英文返回 404，Nuxt 中文返回 429，Mako 英文返回 403。

## 资源 Logo · 日常维护

2026-12-23，两轮专项均已验收通过。后续随资源新增、品牌更新或发现更清晰的官方原件逐项维护。现有 13 个低于 70px 的条目和 17 个使用 GitHub 通用标识的条目保留原样，优先核对品牌归属，避免误用组织头像或无关标识。

只在 [16 个分类列表](../src/data/resource-categories/) 的 `iconUrl` 配置图标。本地图标存放在 [resource-icons](../public/images/resource-icons/)，相同图案复用同一文件，换图时核对全部引用并更新文件名。优先选可确认品牌的独立矢量标志。复杂图形按实际显示尺寸和体积选择高分辨率位图，不放大小图。维护[出处记录](ff-03-resource-audit.md#图标来源)和[素材许可说明](../public/images/resource-icon-notices.txt)，两者均不参与构建映射或页面加载。

- **离线检查**　用本机 Chrome 运行 `pnpm check:icons`，直接读取分类列表，检查路径、缺失、重复、无引用、解码及常见 SVG 外链、嵌图和脚本。低于 70px 的位图仅提示。另需人工核对品牌、裁切、留白与白底对比度。

### 第二轮 · 已发布

2026-12-23，`0b47886` 已随 [Deploy #53](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/51227272173) 发布。Linux 部署测试 9 项通过。[正式站](https://forest.huberyyang.site/#/) 412 个文件均返回 HTTP 200，与验收构建逐字节一致。Chrome 桌面 1512 × 816 和模拟触屏 390 × 844 各核对 411 项标题与图标，并复测 8 个改动分类的列表视图，未出现页面错误。

已核对当前站点与正式回滚副本的目录身份，保留 `/www/.frontend-forest-deploy/releases/51227272173-1`、同名 JSON 和回滚脚本，可回退至 Deploy #52。服务器上传归档已清理。

2026-12-23，以 `bff8928` 为基线。7 项小图换用更清晰的项目素材，Taro 和 Vega-Lite 已分别换成项目自身标志。另有 8 项从 GitHub 通用标识换为项目或所属品牌标志。共 9 份 SVG、6 份 WebP。以 35px 白底核对图形边界，保留 Happy DOM 的完整字标。独立评审后补齐两份 UnJS SVG 内的修改声明，并复核来源和许可记录。

- **覆盖与体积**　411 项中低于 70px 的位图从 20 项降至 13 项，GitHub 通用标识从 25 项降至 17 项。后者本身是 SVG，故纯矢量条目从 294 项变为 295 项。图标目录从 360 个文件、1,026,518 字节变为 368 个文件、1,052,169 字节。其余候选缺少可确认的高清独立标志，后续按来源更新。
- **验证**　`pnpm lint`、`pnpm check:icons`、`pnpm test`（25 项）、`pnpm build`、`pnpm test:browser` 和部署脚本实际解包检查通过。Chrome 桌面 1512 × 816 和模拟触屏 390 × 844 各核对 16 类 411 项标题与图标，8 个改动分类另核对列表视图。Mac Safari 27.2 本地测试页解码 368 个图标通过。
- **冷启动对照**　新旧构建各 3 次，首屏图标请求数与响应体字节数保持一致。Chrome 桌面 18 个、28,055 字节，模拟触屏 6 个、7,233 字节。Mac Safari 1512 × 736 为 42 个、77,995 字节。下潜帧间隔 P95 中位数在 Chrome 为 16.7 至 16.8ms，Safari 均为 18ms。以上为本地构建对照。
- **受影响分类**　桌面 Chrome 新旧构建各 3 轮，从首屏下潜后依次打开 8 个改动分类，图标累计请求数中位数从 203 增至 208，响应体从 613,730 增至 633,753 字节。切换期间各分类的帧间隔 P95 中位数均在 16.7 至 16.8ms。测试使用本地生产构建，未模拟弱网。

### 第一轮 · 已发布

2026-12-23，用户验收通过。图标优化 `fcd7a7c` 和许可文件路径修正 `6a963e2` 已随 [Deploy #52](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/51220522156) 发布。保留现有的本地静态文件、分类按需加载和图片懒加载。页面不依赖外部图标服务。

- **本轮变化**　相对 `ce2e825`，411 项中使用纯矢量图标的从 62 项增至 294 项，已排除旧版内嵌位图的 HeroUI。图标从 350 个文件、5,284,471 字节变为 360 个文件、1,026,518 字节。每个分类总字节数均下降。按 35px 的 2 倍、3 倍显示需求，像素不足的条目从 179、228 项降至 20、27 项。仍有 25 个 GitHub 仓库链接使用平台标识。
- **验证**　对照本地生产构建，分别测首次进入、下潜和切换分类的图标请求。Chrome 桌面 1512 × 816 与模拟触屏 390 × 844 逐类解码 411 项通过。独立评审核对了分类配置、素材和离线检查，抽查后对 p5.js 和 Tauri 进一步精修。未改运行时逻辑、懒加载、交互和依赖。
- **回归**　`pnpm lint`、`pnpm check:icons`、`pnpm test`（25 项）、`pnpm build`、`pnpm test:browser` 通过。离线工具另用正常样本及 7 种异常样本复测。Mac Safari 27.2 本地测试页从当前构建枚举并解码 360 个图标，全部通过。
- **性能**　Chrome 新旧各 3 次，首屏图标响应体累计字节桌面从 69,196 降至 28,055，模拟触屏从 20,934 降至 7,233。桌面下潜后再切分类，累计请求从 59 增至 60，字节从 793,470 降至 102,941。Chrome 两视口三个阶段的帧间隔 P95 中位数均在 16.7 至 16.8ms。Safari 新旧各 4 次，页面脚本触发相同操作，首屏、下潜、切分类分别从 23.5、18、23.5ms 变为 18.5、18、20ms。本地帧间隔用于排查回退，不代表线上耗时或真机触控体验。

### Logo 发布核验

- [Deploy #51](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/51220125647) 在切换前因根目录新增许可文件被拦截，原站未改变。许可说明移至 `public/images/` 后，使用发布脚本的 `unpack` 与 `check_site` 对实际构建验包通过。今后新增静态文件时先核对[发布目录约束](../.github/scripts/frontend_forest_deploy.py)，避免仅用示例包测试。
- Deploy #52 的 Linux 部署测试 9 项通过。[正式站](https://forest.huberyyang.site/#/) 全部 404 个文件均返回 HTTP 200，与修正后的构建逐字节一致。Chrome 桌面 1512 × 816、模拟触屏 390 × 844 各遍历 16 类、411 项，全部 360 个图标解码通过。
- 已核对正式站与回滚目录的身份记录。保留 `/www/.frontend-forest-deploy/releases/51220522156-1`、同名 JSON 和配套脚本，可回退至 Deploy #50。首次失败的上传目录 `incoming/51220125647-1` 已清理。

## 潮汐花园 · 整站性能

2026-12-23，三轮专项结束，进入性能维护阶段。性能专项的发布基线为 [`284d187` · Deploy #49](plans/2026-12-23-chrome-scroll.md#生产发布验收)。日常改动按影响范围回归，出现可复现的卡顿或同条件对照持续变慢时，再针对具体场景排查。保留现有画质、动效时长和交互。

- **首屏与视差**　按 [Chrome 首次下滑对照](plans/2026-12-23-chrome-scroll.md#独立评审与最终复测)分别检查入场期间首次滚轮、同页再次滚动和按钮下潜。按钮路径不能覆盖用户刚打开页面就滚动的场景。
- **高分屏、加载与分类**　按[第二轮维护记录](plans/2026-12-22-deep-performance.md#维护与回归)复查跨屏动画、回顶落点、首页预加载和分类缓存。重点观察 Mac Safari 下潜、分类切换和长列表滚动时的偶发慢帧。
- **昼夜、图标与播放器**　参照[第一轮回归记录](plans/2026-12-22-performance.md)。保留松林和水面反光的分组换色，隐藏动画按可见状态启停，播放器重开时从实际音频进度恢复。不同卡片可能共用同一图标，替换前先核对全部引用。

## 潮汐花园 · 二屏与资源条目

2026-12-23，用户验收通过，`8090922` 经 [Deploy #50](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/51209888431) 发布。点击「开始」停稳后，统计行到页头和分类栏各留 40 px。卡片和列表仅「中文」「EN」与箭头可跳转，箭头优先打开中文地址，缺少中文时打开英文地址。其余区域保持默认指针，保留条目悬浮装饰。

`pnpm lint`、`pnpm test`（25 项）、`pnpm build`、`pnpm test:browser` 通过。独立 Chrome 离线复测 320 至 1920 px 六种视口，上下间距一致。核对两种视图的点击范围和指针，并遍历 16 个分类验证全部 411 个箭头地址。

发布测试 9 项通过。[正式站](https://forest.huberyyang.site/#/) 393 个文件均返回 HTTP 200，与本地构建逐字节一致。Chrome 桌面 1512 × 816 和模拟触屏 390 × 844 复测等距、卡片与列表点击范围、指针和分类切换通过。外链在浏览器内拦截并核对目标地址。保留服务器正式回滚目录 `/www/.frontend-forest-deploy/releases/51209888431-1`、同名 JSON 记录与配套脚本，可回退至 Deploy #49。

## 潮汐花园 · 彩虹与下潜

版本 `dd4cc0f` 已通过[生产发布验收](plans/2026-12-22-rainbow-landing.md#生产发布验收)。

桌面彩虹等比放大至约三分之一屏宽，超宽屏限制拱高，竖屏保持原尺寸。「开始」下潜用时 1350ms，返回仍为 1650ms。调整视差、页头或滚动逻辑时，参照[实施与验收记录](plans/2026-12-22-rainbow-landing.md)复测 Chrome 和 Mac Safari 的落点、窗口缩放与手动打断。视差场景须排除在浏览器滚动锚定之外。

## 潮汐花园 · 加载与异常反馈

版本 `b6fd6cc` 已通过[生产发布验收](plans/2026-12-22-tide-states.md#生产发布验收)。本轮[离线定稿](designs/2026-12-22/tide-garden/tide.html#home)合并首页和全部状态。改动目录、搜索、播放器或错误页时对照[实施及验收记录](plans/2026-12-22-tide-states.md)，重点复测减弱动效模式的插画定位、键盘重试焦点、导航异常分流及重复导航。旧版首页独立稿保留在 37484b4 同路径。

## 潮汐花园

2026-12-22 已按首页交互定稿完成 P0～P5，本地回归和用户验收通过。版本 `85bd117` 已通过[生产发布验收](plans/2026-12-22-tide-garden.md#生产发布验收)。详见[分阶段实施与验收记录](plans/2026-12-22-tide-garden.md)。调整首屏、视差、拖船或海底背景时先核对首次绘制、动画接管和长短分类的对照结果。沿用现有搜索、资源数据和曲库接口。

## 风起珊瑚湾（历史版本）

版本 `6597efe` 已通过[生产发布验收](plans/2026-12-22-coral-bay.md#生产发布验收)。旧稿位置、分类、搜索和播放器的历史交互约定见[实施计划与验收记录](plans/2026-12-22-coral-bay.md)。

## 珊瑚海驿站（历史版本）

[分阶段验收](plans/2026-12-18-coral-harbor.md)记录上一版的交互、实现和测试结果。旧稿可从 Git 提交 `fdc8f81` 查看。2026-12-18，`6fb231a` 已通过[生产发布验收](plans/2026-12-18-coral-harbor.md#生产发布验收)。运行 `pnpm dev` 预览，执行 `pnpm build` 后可用本机 Chrome 运行 `pnpm test:browser`。[FF-07](TODO.md#ff-07-核验媒体传输稳定性) 长时间传输观察仍暂缓。

## 公开曲库迁移

首次打开[音乐播放器](../src/components/MusicPlayer.vue)时，[歌单适配器](../src/services/playlist.ts)请求同源 `GET /public/v1/music/tracks?page=1&pageSize=100`。生产由 Nginx 转给 `qiniu-service`，只取已发布曲目。浏览器直接从 `www.huberyyang.site` 加载音频、封面和歌词。首屏不请求曲库，关闭面板后再打开复用播放器。缺词时显示 ♪，后页加载失败时保留已取得的曲目。

本地运行 `pnpm dev` 即可使用公开曲库，无需配置环境变量或启动后端。[Vite](../vite.config.ts) 只代理 `/public/v1/music/` 到 `https://forest.huberyyang.site`，保留路径和查询参数。歌单需要联网。若歌单正常但音频加载失败，先检查浏览器直连 CDN 的响应，见[本机播放限制](TODO.md#ff-11-核验本机开发时的媒体来源限制)。

**回退边界**　旧 `music-preview-node` 与森林旧代理已退役，`/api/getFileList` 返回 410。原回退副本已清理。恢复前端时从 `68289bf` 或后续验证兼容的提交重新构建，保留公开路由、回环上游及发布清单。恢复后按下方流程复验。不要切回旧代理或使用空清单。

### 2026-12-22 开发代理解耦

- 在 `f19961e` 的隔离副本中去掉环境文件后，原开发服务器对歌单请求返回 200 和首页 HTML。移除旧代理、路径重写及环境读取后，空环境和注入旧变量两种情况下均只有公开曲库代理。用 `GET /public/v1/music/tracks?page=1&pageSize=100` 核对，均返回 JSON，37 首与正式站逐项一致。旧路径在本地以 `Accept: application/json` 请求返回 404。
- Vite 冷启动时首次打开播放器会因补做依赖优化而重载页面，取消歌单请求。将 APlayer 和 Axios 加入预构建后，独立无头 Chrome 在桌面、模拟窄屏空缓存及桌面已有缓存下，均只请求一次文档。首屏无歌单或媒体请求，打开后只查一次歌单。使用真实歌单和本地媒体夹具验证播放、歌词、封面和切歌通过。
- `pnpm test` 18/18、`pnpm lint`、`CHOKIDAR_USEPOLLING=true pnpm build --outDir <临时目录>/dist`、`pnpm test:browser <临时目录>/dist` 均通过。新增[代理回归](../tests/playlist.test.mjs)可检出公开代理缺失、旧代理残留、目标错误和来源改写关闭。清理前后 453 个生产文件的相对路径及 SHA-256 逐项一致。

### 2026-12-22 导航调整

[代理清理发布](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/50934286601)后，[桌面和手机导航](../src/components/Nav.vue)及交互稿统一改为「主页、博客、GitHub」，移除音乐外链，保留站内播放器。新增[浏览器回归](../tests/browser/harbor.mjs)在旧构建上检出顺序错误和多余链接。调整后复跑上方四项检查均通过。另用独立 Chrome 在 1440、961、390、320 像素宽度核对站点构建与交互稿，三个地址和点击区域均正确，无横向溢出。

### 2026-12-22 旧服务退役后复验

在 `0fb82fd` 上使用 Node.js 26.15.1、pnpm 12.29.0、Chrome 159。线上首页和播放器 JS、CSS 与本地构建逐字节一致。

- **本地回归**　`pnpm test` 17/17、`pnpm lint`、`CHOKIDAR_USEPOLLING=true pnpm build --outDir <临时目录>/dist` 和 `pnpm test:browser <临时目录>/dist` 通过。离线用例覆盖分页、取消、异常数据、分包失败、音频重试和延迟歌词恢复。
- **曲库与媒体**　Vite 代理和正式站返回相同的 37 首，顺序摘要与迁移清单一致。每页 20 首复核得到 20、17、0 首。第 1、12、24、37 首详情及下载地址与列表一致。带正式站来源读取 37 个音频的前 64 字节，均返回 206 和 FLAC 文件头。37 份歌词含时间戳，3 张封面为 JPEG。
- **线上操作**　独立无头 Chrome 静音运行，桌面 1440×900、模拟触控 390×844 首屏均未请求曲库或媒体。打开播放器各查一次，37 首标题与歌手逐项同序。首曲播放、暂停、拖到约一半后续播、下一首、重开保持曲目和播放状态均通过，无旧接口请求。另在桌面核对上述四首的中段歌词，与时间戳匹配。
- **验收边界**　操作期间观察到媒体请求 `net::ERR_ABORTED`，续播和切歌成功，未见页面异常或 HTTP 错误。未验证真机、全部歌曲完整播放或持续弱网，保留 FF-07。

### 2026-12-21 正式分支整合

公开曲库接入版本 `68289bf` 已上线，后续沿原历史整合进 `dev`、`main`。当时在同机隔离副本验证的旧版回退路径现已失效。以下为当日记录。

- 以锁文件相同的已安装依赖在隔离目录运行 `node --test tests/*.test.mjs`、`eslint .`、`vue-tsc` 和 `vite build`，17 项通过，453 个公开文件的相对路径和内容摘要与生产一致。
- 部署脚本未改。macOS 缺少 Linux 的 `renameat2`，直接运行部署单测时 3 项报错。仅在测试进程中改用 macOS 原子交换，9 项通过。原脚本在 [Linux 发布记录](https://github.com/HuberyYang-Space/frontend-forest/actions/runs/50258225818)中通过。浏览器交互沿用上方同版验收。

## 待办追踪

[项目待办](TODO.md)集中追踪依赖升级、项目审查和资源链接更新。每项通过固定编号关联后续方案、进度和验收记录。

[FF-08 / FF-09 生产发布验收](plans/2026-11-16-tabs-scroll-and-icon-storage.md#生产发布验收)记录标签原位切换、搜索图标本地化与关联后端图标上传清理。前端 `646a19f`、后端 `e2575c2` 已发布并通过现网回归，456 个公开文件与构建一致。用户再次确认后，26 个精确旧云图标及对应备份已删除，CDN 刷新后旧 URL 全部返回 404；411 个资源图标、三个搜索图标及播放器回归通过。[云对象删除验收](plans/2026-11-16-tabs-scroll-and-icon-storage.md#旧云对象删除验收)记录最终结果。旧后端退役记录见 [FF-10](TODO.md#ff-10-改造关联后端发布流程)。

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

## 2026-12-24 桌面安装与启动图

浏览器使用 `public/icon.svg`，安装图标使用 `brand/` 的纸感贴纸原图。`pnpm build` 生成带内容指纹的清单和 20 组横竖屏 iOS 启动图，并执行 `scripts/check-pwa.mjs`。不注册 Service Worker，不新增网页启动层。

本地 `pnpm lint` 和 `pnpm build` 通过。Chrome 159 可解析清单，普通打开未请求启动图。`pnpm test`（25 项）和 `pnpm test:browser` 通过，覆盖搜索、导航、滚动恢复。发布脚本的目录交换依赖 Linux，须在部署工作流复验。iOS 主屏冷启动待真机验证。
