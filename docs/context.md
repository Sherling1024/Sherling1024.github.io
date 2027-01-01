# 站点上下文（交接）

> 用途：新对话开头读这份 + `docs/web-creation-experience.md`，即可快速接手，不必翻旧对话。
> 记录时间：2027-01-01。站点当前版本：**v4.10**（本次发布；之后以 `VERSIONS.md` 和 `deploy/gh.ps1 commit` 为准）。
> 线上：<https://sherling1024.github.io/>　仓库：<https://github.com/Sherling1024/Sherling1024.github.io>

## 1. 项目概览

- 个人站（Sherling），Astro 静态站，使用主题 A（纸感 Editorial，`src/themes/Editorial.astro`）。主站为 Astro 静态站，常规交互内容写入 GitHub JSON；访问统计、最近访客、学习作答、最近浏览与计划 04/06 的组内数据走 Cloudflare Pages Functions + D1/R2（见 §4、§6）。
- 站内可改「现在」、写随想、改项目/旅行/计划/家教、给旅行照片起标签等：站主通过浏览器里的 GitHub token 调 GitHub Contents API 写仓库 JSON（计划 04/06 组友改用组内访问码读写受保护存储），GitHub Actions 自动构建部署（约 1–2 分钟）。
- 设计基调：纸色 `#faf8f2` 左右、深墨文字、红棕强调色 `#a13a27`；中文字体为衬线风格（Iowan/Georgia/宋体栈）；地图标签用无衬线中文回退（见 §4）。
- 内部设计语言（不对外展示）：「线栏」= FWM 组会式的横线/竖线栏目设计，替代框式容器、胶囊标签与圆角输入框；「一刻」= 首页「现在」状态区（在学/在读/在看/在）；「横」「纵」分别表示该处用横线/纵线；「三色渐变」= 普通未选中、悬停但未选中、选中三种颜色状态（纵线都要加，承担交互的横线可以加，纯分割横线不用）。层级线：同一层级内容用纵线分割（第一层粗纵线、第二层普通纵线），不同层级用横线分割。
- 站点语言：中文；英文仅用于代码/标识符/命令。

## 2. 路由与页面

| 路由 | 文件 | 用途 |
|---|---|---|
| `/` | `src/pages/index.astro` | 首页：左「欢迎来到 Sherling 的个人网站！」「这里是Sherling的数字秘密花园。」+ 现在 + 签名（无标签、正文强调色；当前签名、日期、往期展开；点击签名编辑/查看）；右侧「继续浏览」最近访问列表（保留线栏条目样式；站主用 GitHub token 跨设备、普通访客用本地匿名 vid；无记录时隐藏） |
| `/plan/` | `src/pages/plan/index.astro` | 计划总览（「计划」+七项列表：星闪学习、Linux、佛山家教、组会、网站优化与更新、临时加班、今天所做的工作；每项左侧纵线三色渐变，直接点击文字进入，无「进入 →」；纵线统一长度由 `src/lib/plan-rail.js` 按当前最长计划自适应（反水桶：更高新计划抬高标准，更矮保持原样）；组会进入 `/plan/nearlink-weekly/`） |
| `/plan/site-updates/` | `src/pages/plan/site-updates.astro` | 网站优化与更新：独立于随想的记录页；列表 + 就地增/改/删/存档（`archivedAt`，待办/存档视图可切换并恢复），发布时间自动写入且精确到分；数据只通过 GitHub token 读写线上 `src/data/site-updates.json`，不在本地保存数据；表单在标题工具栏正下方 |
| `/todo/` | `src/pages/todo.astro` | 待办：独立待办列表页（沿用网站优化记录页的增/改/删/存档/恢复与 GitHub token 写回）；页脚「笔记」入口已替换为「待办」；数据存 `src/data/todos.json`；当前含 13 条视频推送待办（2026-11-10～12-28） |
| `/plan/temp-overtime/` | `src/pages/plan/temp-overtime.astro` | 计划 06「临时加班」：组内访问码门禁；日志式二级页，条目倒序 `[YYYY-MM-DD HH:MM]正文`，可就地编辑/删除/挂多图（jpg/png/webp，≤50MB）、独立图片区（12 栏自由排版、拖拽/← → 重排、存档/恢复）；数据经 `/api/group/plan05` 读写 D1，图片经 `/api/group/plan05/image` 读私有 R2（`group/plan05/images/`），说明文件经 `/api/group/plan05/file` 下载（`group/plan05/files/`）；组内访问码可读写，不写 GitHub |
| `/plan/today/` | `src/pages/plan/today.astro` | 计划 07「今天所做的工作」骨架：空态、写一条（文本可空时用图片）、可选多图与标签（图片站 R2，前缀 `td-`）、点击条目就地编辑、垃圾桶删除；数据 `src/data/today.json`（当前空）；尚无独立图片区/自由排版/存档 |
| `/plan/nearlink-study/` | `src/pages/plan/nearlink-study.astro` | 计划 01「星闪学习」：公开阅读的每日重复学习系统，采用「资料库 + 主题卡片」；「今天复习」列出到期主题（记得/模糊/忘了，按天记入 `reviews`）、「学习地图」按路径分组并可点击编辑、「学习资料」只读展示 6 篇资料（`src/data/nearlink-materials.json`）；3 个起始主题（`src/data/nearlink-study.json`）可选 `sources` 关联资料并在卡片上显示链接；间隔 1/3/7/14/30/60 天，模糊/忘记次日再复习；GitHub token 读写主题 JSON，网络失败回退 `https://sherling-images.pages.dev/api/study`；每个主题可展开作答、提交 AI 批改与查看历史（作答存 D1 `study_attempts`，`/api/study-attempts` 与 `/api/study-grade` 均需站长 token），页面顶部显示已复习 X/Y、累计作答次数、平均分与待复习数；主题含 `keyPoints` 参考要点 |
| `/plan/nearlink-weekly/` | `src/pages/plan/nearlink-weekly.astro` | 每周三 FWM 老师组会周报：组内访问码门禁；本周记录、过往记录、每周 PPT 上传/下载；数据经 `/api/group/plan03` 读写 D1（version 乐观锁），PPT 用独立密钥 AES-GCM 加密后经 `/api/group/plan03/file` 存私有 R2（`group/plan03/files/`）；页内「星闪随记」：标题下常驻空输入行，失焦/Ctrl+Enter 自动保存并清空，可看/改/删（墓碑合并）；每周三 23:59 后本周周报与随记自动归入「过往记录」（`archivedAt`/`week`，旧随记按周一至周日归属补 `week`）；组内访问码与站主 GitHub token 均可读写 |
| `/plan/embedded-linux-7days/` | `src/pages/plan/embedded-linux-7days.astro` | 嵌入式 Linux 七天计划（勾选/笔记/提示词/词条抽屉/同步） |
| `/plan/foshan-tutoring/` | `src/pages/plan/foshan-tutoring.astro` | 佛山市初三数学家教页（8 节课；12-12、12-19、12-26 三课次；题目卡片含「一题多解」建系法/传统几何法；AuxFigure/DynFigure/GeoSteps 交互；12-26 新增 5 题作业讲评、动点演示与辅助线分步图） |
| `/plan/foshan-tutoring/preview/` | `src/pages/plan/foshan-tutoring/preview.astro` | 带「交互测试页（未上线）」横幅的保留测试页（尚未清理，删/并前先确认） |
| `/trips/` | `src/pages/trips.astro` | 旅行：默认地图、时间线、日志三词切换；城市 gallery + 图片上传（返回地图旁）；时间线 2027 上方也有「上传图片」（左侧）；从任一一侧上传后最新图成为封面，并同步时间线卡片、地图城市头像与城市相册；照片大图支持沉浸式全屏预览与隐藏交互；日志视图含公开粗层（GitHub）与私密细层（D1/R2，访问码或站主 token 解锁），站主进入日志页或在显示位置时自动记录当前位置（5 分钟节流）；顶部无标题，底部纯文字词切换 |
| `/thoughts/` | `src/pages/thoughts/index.astro` | 随想：列表 + 就地加/改/删/存档（`archivedAt`，在 + 和删除之间的线性 SVG 软盘存档图标、待办/存档视图可切换并恢复）；数量「共 N 条」；直接点击条目编辑；工具图标在标题右侧并统一热区居中对齐，输入表单在其下方；`?new=1` 时自动展开写一条输入框（无 token 走统一设置页引导并返回） |
| `/projects/` | `src/pages/projects/index.astro` | 项目列表（含《大明王朝1566》人物关系图入口） |
| `/projects/daming-1566/` | `src/pages/projects/daming-1566.astro` | 《大明王朝1566》人物关系图：先导背景卡 + 阵营筛选/搜索/点选人物看关系与说明，左上返回项目列表 |
| `/notes/` | `src/pages/notes/index.astro` | 计划页笔记总览（v3.25 起页脚入口移除，页面保留） |
| `/about/` | `src/pages/about.astro` | 关于 + 联系方式（QQ 企鹅+号码可点复制，B 站图标点跳 App/桌面 Web，GitHub 黑图标链仓库） |
| `/settings/` | `src/pages/settings.astro` | token、连接状态、版本号、少量灰色小字说明；清除 token 使用纸色 Editorial 确认弹窗（取消 / Esc / 清除） |
| `/glossary/`、`/glossary/[term]/` | `src/pages/glossary/*` | 词条页（目前只有 `rm`） |

## 3. 关键文件

- 文章已移除（v4）：`src/content/posts/`、文章页与写文章入口均已删除。
- `src/data/content.ts` — 站点信息 `site`（站名/联系/关于/页脚等）。
- `src/data/now.json` — 首页「现在」四行（在学/在读/在看/在；「在看」当前为《大明王朝1566》）。
- `src/data/signatures.json` — 首页「签名」历史（`items` 数组，最新在前，每项 `{text, at}` 完整 ISO 时间；当前仅一条 2026-12-27「知我者，谓我心忧；不知我者，谓我何求。」）。
- `src/data/thoughts.json` — 随想（id、text、ts 时间戳、可选 `archivedAt`；按时间倒序，记录精确到秒）。
- `src/data/site-updates.json` — 网站优化与更新记录（id、date、ts、text、可选 `archivedAt`；页面展示精确到分，线上页面只读写 GitHub 上的该文件，不在本地保存数据；时间戳无前导点）。`scripts/site-ops/` 提供线上领取、QQ 提醒与在线存档脚本，`.site-ops/state.json` 是本地自动化状态（已忽略，不入库）。v3.25 起视频推送待办已迁出，当前共 54 条记录且全部为存档（19 条旧记录 + 2026-12-17 两篇文章迁移 13 条 + v4 精简需求 1 条 + v4.3 完成 4 条 + v4.3.bug-fixed 1 条 + v4.4 组内访问权限 1 条 + v4.5 地图头像阈值 1 条 + v4.6 四条（定位、阈值再调、统计核对、签名点赞）+ v4.7 五条（桌面悬停、定位配色/图例、站长地址同步、Via 定位兜底、60 秒自动关闭）+ v4.8 一条（计划号重排）+ v4.9 两条（旅行日志、设置页纸色确认弹窗）+ v4.9.bug-fixed 一条（移动端定位兜底与提示）+ v4.10 一条（精确定位外部浏览器引导））。
- `src/data/todos.json` — 待办（`items` 数组：`id`、`date`、`ts`、`text`，可选 `archivedAt`；页面 `/todo/` 只读写 GitHub 上的该文件；当前含 13 条按日期合并的视频推送记录，共 56 个视频）。
- 计划 06 旧公开数据文件 `src/data/temp-overtime.json` 已移除；现数据存 D1 `group_docs`（name=`plan05`，日志 `items` 与图片元数据）与私有 R2 `group/plan05/*`（旧文件仅 git 历史留痕）。
- `src/data/travel-log.json` — 旅行日志公开粗层（`{items}`：id、ts、place、province、city、district、source、images；不存经纬度与街道）；私密细层存 D1 `travel_logs`（含 lat/lon/accuracy/address/road/poi 与私密图片元数据），私密图片存私有 R2 `travel-private/`。
- `src/data/today.json` — 计划 07「今天所做的工作」日志（`items` 数组：`id`、`ts`、`text`、`images`；当前 `items: []`；页面 `/plan/today/` 通过 GitHub token 读写）。
- `src/data/nearlink-study.json` — 计划 01「星闪学习」主题（`items` 数组：`id`、`title`、`path`、`question`、可选 `sources` 资料 ID 数组、`stage`、`lastReview`、`nextReview`、`createdAt`、`reviews`、`keyPoints`；当前 3 个起始主题；页面 `/plan/nearlink-study/` 通过 GitHub token 或 `/api/study` 代理读写）。
- `src/data/nearlink-materials.json` — 计划 01 学习资料库（`items` 数组：`id`、`title`、`url`、`kind` 官方/实战、`stage` 入门/协议栈/动手/组网、`source`、`summary`；当前 6 篇，页面只读展示）。
- `src/data/projects.json` — 项目；`src/pages/list/index.astro` 里的清单数据在该页内。
- `src/data/trips.json` — 旅行（城市、日期、状态 `plan/booked/visited`、cover、photos）。上传新照片只更新未访问行程的 `cover`；已访问行程保留原封面，照片仍追加进 `photos`。
- `src/data/trip-labels.json` — 旅行城市 gallery 里每张照片的日期与标签（键 `tripId:index`；新格式对象 `{date,label}`，兼容旧字符串标签；缺省标签显示「添加标签」淡色占位）。日期显示优先级：`date` 字段 > WebP 文件名末尾的拍摄时间戳（`YYYYMMDDHHmmss`）> 行程 `date`；例如南京 `t20251005-11:0` 的 10.8 编辑、实拍 10.7 那张由 `date` 覆盖为 2025-10-07，上海自己的 `20251008-20251008182628.webp` 显示 10.8。
- `src/data/trip-originals.json` — 旅行照片原图映射（键为 WebP 路径，值为 `{src, size}` 原图相对路径与字节数）；对应原图在 `public/trips/originals/`，由「小米互传」批次中 23 张按时间戳匹配的旅行照复制而来。v2.35 起其中 4 张原图做过人物处理（0917 佛山竖屏裁掉上方人物；0422/0502/0629 只模糊人脸），1013/1019/1207 已恢复原图（WebP 与原图同步恢复）；对应 WebP 封面按需同步，`size` 为当前文件字节数。
- `src/data/now.json`、`src/data/media.json`、`src/data/glossary.json`（词条，含 `rm`）、`src/data/version.json`（页面显示版本）。
- `src/data/china-map.json`（34 省界）、`china-cities.json`（城市中心）、`cities.json`、`city-bounds.json`（18 旅行城市 + 省会/首府特殊轮廓 `capitalProv`）、`public/city-bounds-all.json`（370 个地级行政区界线，仅 k≥2.2 时懒加载）。
- `src/data/tutoring/2026-12-12.json`、`2026-12-19.json`、`2026-12-26.json`、`tutoring-now.json` — 家教课次/题目/动效配置（12-19 含 9 题、12-26 含 5 题，每题含 `methods` 一题多解）。
- `src/components/tutoring/` — `AuxFigure.astro`（辅助线分步）、`DynFigure.astro`（动点滑块）、`GeoSteps.astro`（通用几何分步 SVG）、`QuestionCard.astro`、`TeachFigure.astro`、`TutoringBody.astro`。
- `src/components/ContactLinks.astro` — 关于页联系方式图标（QQ/B 站/GitHub）。
- `src/components/TokenGate.astro` — 全站 token 未设置引导：`window.SherlingAuth`（`token` / `needToken` / `goSettings` / `showToast`），拦截 `a[data-needs-token]`，顶部 toast + 1 秒后跳 `/settings/?next=...#token`。
- `src/lib/markdown.ts` — 零依赖 Markdown 渲染：支持标题/列表/引用/代码块/粗体/链接；实现了「代码卡」（可有语言标签、行号、深色、复制、下载）与 ```` ```output ```` 折叠「预期输出」，以及 `[[词条]]` 链到 `/glossary/<term>/`。
- `src/lib/plan-rail.js` — 计划页纵线统一长度的纯逻辑：`resolveRailHeight(heights, current)` 只升不降，取最长计划纵线为标准。
- `src/lib/nearlink-weekly.js` — 星闪组会周报的 PBKDF2 + AES-GCM 加解密、周日期与状态合并工具（entries 与独立随记 notes，notes 按 id/updatedAt 合并、删除用墓碑；`weekKey` 以周三 23:59:59 为界、`isWeekExpired`、每项 `archivedAt` 与 notes `week`/`archivedAt`），以及附件独立密钥加密（`sealAttachment` / `openAttachment`，上限 50 MB；页面与 Node 测试共用）。
- `src/themes/Editorial.astro` — 在用主题，含全局内联：token 状态读取、Service Worker 注册（v4.3 移除手动页面预取；v4.3.bug-fixed 关闭 Astro 自动 prefetch 并在 html/body 禁用 overscroll 下拉刷新，避免滚动触发加载进度条）、首页「继续浏览」脚本（`/api/recent`）；v3.23 起挂 `<ClientRouter />`（Astro 软导航）与全站唯一的上传进度条 `#upload-progress`（`transition:persist="upload-progress"`，切页迁移同一节点）。
- **软导航脚本约定（v3.23 起）**：所有会执行的页面/组件 `<script>` 统一加 `data-astro-rerun`（纯 JSON 的 `<script type="application/json">` 不要加）；带静态 `import` 的脚本在加 `data-astro-rerun` 后会被原样内联成无 `type="module"` 的脚本而报错，必须改成 `is:inline data-astro-rerun` 经典脚本（或像周报页那样用 `?raw` 取库源码并 `set:html` 注入）；重复执行的脚本用 IIFE 包裹，窗口/文档监听用 `AbortController` 在 `astro:before-swap` 时清理，异步回调前检查关键 DOM 是否仍在文档中。当前 27 个可执行脚本已全部加 `data-astro-rerun`。
- `public/sw.js` — Service Worker（缓存名 `sherling-site-v1`；导航 SWR、`/_astro/` 缓存优先、城市 JSON SWR）。改版后如需强制更新可提升缓存名。
- `astro.config.mjs` — `site: "https://sherling1024.github.io"`、`trailingSlash: "always"`、`build.format: "directory"`、`inlineStylesheets: "always"`、`vite.server.port: 4321`、`devToolbar.enabled: false`（本地预览不显示遮挡底部按钮的黑色 Astro 工具条）。
- `deploy/` — `gh.mjs`/`gh.ps1`（GitHub API 封装：commit/ref/tag/untag/runs/pages/workflow 等）、`push-api.mjs`/`push-api.ps1`/`push.ps1`（推送兜底）、`tag-release.ps1`（直连 git，网络不通时会失败）、`check-publish.ps1`、`check-parity.mjs`。
- `docs/web-creation-experience.md` — 站主已确认的网页设计经验（11 条，含「线栏」「一刻」与「横 / 纵 / 三色渐变」内部语言）与 AI 候选的审核规则（AI 候选先给站主审核，批准后才写进去）。
- `docs/context.md` — 本文件。

## 4. 存储、token 与同步

**计划 04/06 组内访问码**
- 两个组内访问码（组友一、组友二，write 权限）由站主保管/分发；只可在 `/plan/nearlink-weekly/`、`/plan/temp-overtime/` 使用，可读写这两个计划的 D1 数据与私有 R2 附件/图片，不能修改站点其他页面或仓库 JSON；D1 只存 SHA-256 哈希，可单独吊销/改角色。
- 计划 04/06 页面会把访问码存本机 `sherling_group_key`；组友不需要 GitHub token。站主仍可用 GitHub token 管理全站。

**旅行日志**
- 公开粗层写入 `src/data/travel-log.json`（站主 GitHub token；公开读取走 GitHub raw / jsDelivr），图片走现有 `/upload` 图片站。
- 私密细层存 Cloudflare D1 `travel_logs`，图片存私有 R2 `travel-private/`；`/api/travel-logs`（GET/POST/PATCH）、`/api/travel-image`（GET/POST）要求 Origin 合法且 Bearer 为站主 GitHub token 或独立访问码。
- 独立访问码 `tl_…` 存在 D1 `travel_tokens`（只存 SHA-256 哈希，可吊销），只可读私密日志，不能改站点其他内容；站主 `sherling_gh_token` 可读写与上传私密图片。
- 自动记录：站主进入日志页，或在地图点「显示位置」且定位可用时记录（倒查 Nominatim；5 分钟节流）；公开只写省/市/区与地标，私密含经纬度/精度/街道/POI；普通访客进入日志页不会自动记录。
- 本地缓存的访问码为 `sherling_travel_code`，公开日志缓存 `sherling_travel_log_cache_v1`，上次记录时间 `sherling_travel_last_ts`。

**GitHub token**
- 站内 token 存浏览器 `localStorage` 的 `sherling_gh_token`（全站共用；`/settings/` 管理）。
- 建议 Fine-grained token：仅 `Sherling1024.github.io` 仓库，Contents 读写，90 天有效。
- 只存在浏览器，不上传、不进仓库、不写进聊天。
- 写入仓库均通过 `api.github.com` Contents API；无 token 时部分功能只留本地。
- 未设置 token 时，需要 token 的入口由 `TokenGate` 统一提示「您还未设置Github Token哦，先去设置一下吧。1秒后自动弹至设置页」，1 秒后跳 `/settings/?next=...#token` 并聚焦输入框；保存后返回目标页。token 无效/过期同样跳设置页。

**localStorage key（已验证）**
- `sherling_gh_token` — 全站 GitHub token
- `sherling_write_draft` — 写文章草稿（v4 起文章页已删除，废弃）
- `sherling-plan-embedded-linux-7d` — 计划页勾选/笔记等本地状态（另有 `-ts` 时间、笔记 key）
- `sherling-plan-notes-embedded-linux-7d` — 计划页笔记
- `sherling_trip_labels_v1` — 旅行照片元数据本地缓存（`tripId:index` → `{date,label}` 或旧标签字符串）
- `sherling_sign_preview_v1` — 首页签名的本地预览数据（仅本地/局域网预览编辑时使用，不写线上）
- `sherling_trip_local_photos_v1` — 旅行图片上传的本地测试缓存（localhost/127.0.0.1 及局域网私网 IP 均走本地测试，按 tripId 存 dataURL；`?upload=remote` 可强制走 GitHub 远端）
- `sherling_group_key` — 计划 04/06 组内访问码（本地保存；组友使用各自的访问码）
- `sherling-plan-nearlink-weekly-v1` — 组会周报本机缓存（v4.4 起存明文 `{plain:true,data,serverVersion,...}`，兼容旧加密缓存）
- `sherling_travel_code` — 旅行日志私密访问码（输入解锁后保存；移除即锁定）
- `sherling_travel_log_cache_v1` — 旅行日志公开粗层缓存
- `sherling_travel_last_ts` — 上次自动记录位置时间（5 分钟节流）
- `src/data/travel-log.json` 也在仓库内可写（仅站主；公开粗层），推送前须同步。
- 前端 `src/data/version.json` / `package.json` / `VERSIONS.md` 版本同步（当前 4.10，本次发布）。
- `sherling_vid` — 匿名访问统计与最近浏览的本地随机 ID（24 位十六进制，清除浏览器数据会变化）。

**仓库内可写 JSON（手机端也会改，推送前必须先看远端）**
- `src/data/thoughts.json`、`src/data/trips.json`、`src/data/trip-labels.json`、`src/data/now.json`、`src/data/projects.json`、`src/data/posts.json`、`src/data/glossary.json`。
- `plan-state/embedded-linux-7days.json` — 计划页跨设备同步（手机端经常只改这个文件！推送前务必同步远端，否则整树覆盖会冲掉）。
- 计划 04 旧 `plan-state/nearlink-weekly.json` 已移除（其历史密文仍在 git 历史）；现数据存 D1 `group_docs`（name=`plan03`），PPT 加密后存私有 R2 `group/plan03/files/`。
- 旧独立分支 `nearlink-files` 的 `files/<32hex>.bin` 是 v4.4 前遗留（不再由站点读写）；现役 PPT 密文只存私有 R2 `group/plan03/files/`；旧公开下载文件 `public/downloads/raw32-pressure-conversion-20261230.md` 已移除，下载改走鉴权接口。
- `state/tutoring-now.json`（若存在）/`src/data/tutoring-now.json` — 家教页当前状态。

## 5. 交互与设计约定（已确认）

1. **少按钮**：交互尽量用可交互文字/图标（`×` 关闭、加号、垃圾桶）。按钮无边框、无底色；强调色/下划线表达选中与主要动作。
2. **少说明**：说明文字尽量删除；状态类文字（已保存/已删除/未连接/版本号）保留，但设成小号灰色。
3. **优先改现有元素**：能用「点击元素→变输入/变头像/展开」就不新增弹窗、右侧栏、说明卡。
4. **同一数据只定义一处**，多处展示从它派生（避免重复维护）。
5. **移动端**：图标按钮触控区约 40px；`+` 可大一些；移动端输入框、文本、图片不横向溢出。
6. 细节：站点字体正文衬线；**地图省/市名** `font-family: "Iowan Old Style", Georgia, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`（中西混排，解决小号中文衬线发虚）；地图省界/市界/首都省会用色与线宽见 §6；图例含热度 1/2/3+ 城、去过/计划/选中、首都·省会·首府。
7. 新增经验：先给站主 2–5 个候选，明确说“待审核”，用户批准后再写入 `docs/web-creation-experience.md`。当前该文件待审核栏为空，已确认 13 条。
8. **内部设计语言**（2026-12-24 站主确认）：**线栏** = FWM 组会式的「用横线/竖线栏目代替框式容器」设计风格；**一刻** = 首页「现在状态」（在学 / 在读 / 在看 / 在）这块小设计。只在内部沟通与文档中使用，不对外展示。

## 6. 旅行地图（`/trips/`）专项

- **默认地图**，底部（页面底）两个纯文字词「地图」「时间线」切换；时间线是原卡片墙（正常滚动）；地图模式 `body` 锁 100dvh 不滚动，一屏（标题行/大字/统计行/说明卡/地图边框均已去掉），标题上方留白已减半。
- 地图画布占满页面宽度，SVG `preserveAspectRatio` 等比居中（宽矮窗口两侧会有留白，这是“不变形+一屏”的取舍；若要满宽需允许纵向滚动或裁切）。
- 缩放手势：滚轮/触控板（`deltaY * 0.003`，速度是早期两倍）、双指捏合、双击放大；拖动平移；`Esc` 或点空白回全国；省份 hover/点击可放大。底部纯文字切换词 `sticky` 在时间线态可用。
- **移动端与桌面端解耦（v3.25.bug-fixed.1）**：桌面端交互回退到移动改动前（v3.25 / `870c048`）：只响应 `.dot`、原 `zoomAt`、拖动阈值 5px、`moved < 5` 点击判定；移动端（touch / coarse pointer）单独使用 12px 热区、城市名/头像可点、南海诸岛与比例尺不拦截，拖动/捏合通过 rAF 合并只更新 viewBox，手势时临时隐藏标签/头像，结束再完整 `apply()`。CSS 移动热区规则限定在 `@media (pointer: coarse)`。
- **移动端连续捏合缩放中心修复（v3.25.bug-fixed.2）**：`apply()` 的屏幕原点缓存改为直接使用 `getScreenCTM().e/f`（不再重复叠加 viewBox 原点），修复首次放大后的第二次捏合中心偏移；移动端 `.map-avatar` 设为 `pointer-events:none`（点击穿透到 12px `.dot-hit`），避免头像拦截双指；touch `pointerdown` 刷新 CTM 缓存。
- **移动端拖动/捏合跟手（v3.25.bug-fixed.3）**：单指拖动只通过 rAF 写 `viewBox`，超过 5px 阈值即加 `.zooming` 隐藏标签与头像，不再逐帧重排 `.map-avatar`；双指捏合改为以手势起点（起始 viewBox、尺度、中点世界坐标）为基线直接计算，支持双指中点平移与缩放；松开一指后剩余手指可继续拖动平移；触摸 `pointerdown` 先 flush viewBox 再刷新 CTM。
- **地图详情异步加载不阻塞交互（v3.26）**：`city-bounds-all.json` 在地图空闲时预取（`requestIdleCallback`，回退 `setTimeout`），`d`/`special` 按 `M` 边界切成约 8KB 分块 path（首块沿用原 `#all-city-paths` / `#all-city-special`），354 个 `.other-label` 每批 32 个渐进创建；`.dragging` / `.zooming` 期间暂缓构建，手势结束恢复；构建完成仅在 `k >= 2.2` 且非手势时 `apply()`，避免跨过 2.2 倍缩放时整页阻塞。
- **桌面端红点转头像阈值（v3.27 / v3.28 / v4.5 / v4.6）**：`BASE_AVATAR_K=2.2`；桌面广东六市（深圳、中山、惠州、佛山、广州、东莞）及香港阈值为 `2.2 × 1.25 = 2.75`；桌面其余城市在 v3.28 乘 1.25、v4.5 再乘 1.5、v4.6 再乘 2，为 `2.2 × 1.25 × 1.25 × 1.5 × 2 = 10.3125`；移动端全部保持 `2.2`。`avatarKFor(city)` 统一供 `apply()` 头像显隐、`dot.avatar-on` 与 `clearHover()` 使用；城市名标签仍在 2.2 显示。
- **实时定位（v4.7）**：地图右下`显示位置`按钮（`#map-geo`）点击后由用户手势请求浏览器 Geolocation；成功后每 60 秒自动关闭监听与标记（再次点击可重开），页面隐藏、进入城市时也会停止；按 `x=(lon-73)*0.8, y=54-lat` 投影，绿色保留色 `--loc`（#2f7d4f）绘制定位点、精度圈与按钮，图例新增「当前位置」。设备定位失败（如 Via WebView）时兜底请求云端 `https://sherling-images.pages.dev/api/geo`（Cloudflare 请求 IP 经纬度，近似，不存储），标注「网络定位」；设备定位可用时不请求。仅站长（`localStorage` 有 `sherling_gh_token`）且来源为设备定位时，成功后用 Nominatim 反向地理编码（省/市/区/道路/社区，不取门牌号、邮编、小区名）同步首页 `now.json` 的「在」项，每次点击最多一次，失败不影响地图显示。桌面端 `pointermove`/`pointerdown` 以 18px 半径选择最近红点触发头像悬停/点击，不再要求正中心。v4.10 新增定位帮助卡片（地图图例与日志头部入口，定位失败/权限拒绝/非 HTTPS/不支持/精度 >500m 时自动展开），说明系统与浏览器「精确位置」权限和 Via/微信等内置浏览器限制；Android 可用 `intent://` 跳 Chrome，支持复制带当前视图的链接；`/trips/?view=log` 可直达日志页。
- 比例尺在左下，随缩放/平移/窗口变化换算（全国 500km、放大后 50km、手机 2000km 等）；右下 `南海诸岛` inset（九段线 non-scaling）。
- **界线规则**：
  - 省界（34 省，含海南/台湾闭环已修复；`b180–b192` 的拓扑经验）：深色 `#5e513f`，1px（non-scaling）。
  - 市界：只保留同省相邻市共享边（与省界/海岸/国界重合的市界全部舍弃），浅色 `#9a8970`，0.8px（non-scaling）；`city-bounds-all.json` 全国 370 个地级区划（含自治州/盟/地区/直辖市）懒加载。
  - 首都/省会/首府：北京（首都）+ 27 个省会/自治区首府（直辖市天津/上海/重庆不特殊），红棕 `#a9442e`；普通其他市界/省界另色；图例「首都·省会·首府」。
- **标签**：
  - 全国视图显示 34 省短名；`k≥2.2` 时隐藏省名、显示市名+城市轮廓；悬停/点击某城市时隐藏全部省名，只显示该城市名。
  - 市名/头像自动避让点、头像和彼此；视图裁切处隐藏；安阳/鹤壁、珠海/澳门这样极近的成对城市现在都可见（修复：标签碰撞不把其它标签的旧占位当障碍）。
- **城市交互**：悬停红点→红点变成圆形头像+显示城市名（无面板/无新元素）；点击→城市 gallery 页（标题+「N 张照片 · N 段行程」+ 照片按时间新→旧，每图下「YYYY-MM-DD + 可编辑标签（无标签显示『添加标签』淡色占位）」，点击标签就地改、点空白/失焦保存；底部行程列表仅在无照片城市保留「去过/计划」原始列表）。日期显示优先级：`trip-labels.json` 的 `date` > WebP 文件名末尾时间戳 > 行程 `date`。点开大图进入沉浸式预览：优先显示 `trip-originals.json` 中对应的原图（无映射回退 WebP），先尝试 Fullscreen API 进入电脑全屏，不支持/被拒时回退为铺满视口的黑色预览层；横屏照片在桌面横屏（≥900px 且横向）自动 `object-fit: cover` 居中裁切铺满（无黑边，按 3200×2000 与 1920×1080 验证），竖屏/正方形照片保持 contain 不裁切，手机竖屏暂不处理交互与裁切；隐藏交互（默认不显示，仅悬停对应位置显现）：右上角悬停显示纯文字 `×` 点击退出，右下角悬停显示纯文字「下载原图 + 大小（MB，两位小数）」，左右各 10% 边缘悬停显示「上一张 / 下一张」并点击切换所有旅行照片（按时间新→旧跨图册连续，首尾不循环，顶部提示当前图册与「已是第一张/最后一张」；键盘 ←/→/Esc 也可用）；右上角关闭热区为 2.5 倍、图标 2 倍；进入预览时底部弹出 3 秒交互提示。时间线封面也可点击打开预览。
- **图片上传**：城市 gallery 页「← 返回地图」旁「上传图片」，时间线 2027 上方左侧也有入口（上传到最新一段行程）。图片在浏览器转 WebP（≤1 MB，长边 1600px 起逐级压缩），追加到对应行程的 `photos`；未访问（计划中）行程同步更新封面与城市头像，已访问行程保留原封面；本地/局域网预览（localhost/127.0.0.1/私网 IP）一律走本地测试模式，存 `sherling_trip_local_photos_v1`；只有 `?upload=remote` 或正式构建的线上域名才上传到 `public/trips/` 并同步 `src/data/trips.json`（先看远端 sha，409 重试）。已有照片的行程，标签下标必须取完整 `photos` 中的实际下标（本地 `savedTrip.photos.length-1`，远端接口返回的 `index`），否则会写错标签。上传时自动读取 EXIF（JPEG/PNG/WebP 的拍摄时间、GPS）与文件名日期/文字：日期优先 EXIF 再文件名，标签优先文件名再 GPS 最近城市；单张两项都识别到时跳过弹窗，缺项时弹「补充图片信息」预填已识别值并让用户补齐；v3.9 起支持多选（浏览器文件/相册选择器与手机端经系统文件页进小米相册/MT 管理器两条通道均带 `multiple`，手机端不再弹来源选择框，点「上传图片」直接进系统文件页）：多张一次选入后弹批量弹窗，顶部统一日期/标签同步到全部图片，下方队列逐张显示缩略图、日期、标签，可单独修改或移除；各张标签不同时统一标签留空、逐行保留各自识别值；提交后逐张上传并显示「第 i/n 张」进度，弹窗打开期间隐藏进度条；v3.10 起上传进行中仍可继续点「上传图片」选择下一批，新批次在弹窗补完日期与标签后进入内存上传队列（提示「已加入上传队列（N 张）」），当前批次串行上传结束后自动开始下一批，弹窗打开期间进度条隐藏、关闭后恢复显示；若上一批仍在读取识别信息会提示稍候；日期与标签按 `tripId:index` 写入 `trip-labels.json`（对象 `{date,label}`，兼容旧字符串）与本地缓存，城市相册同步显示。v3.3 起正式线上上传新照片时，先把原图（JPEG/PNG/WebP 直传，其他格式用生成的 WebP）POST 到图片站 `https://sherling-images.pages.dev/upload`（`Authorization: Bearer <GitHub token>` + `X-File-Name`，Function 校验 token 对主站仓库有 push 权限），成功后在 GitHub `src/data/trip-originals.json` 登记 `/trips/<webp名> → {src:"/trips/originals/<原图名>",size}`，并同步内存映射，沉浸式预览/下载随即走图片站；本地上传仍只存本地缓存，不访问图片站。
- **上传进度条（v3.23）**：全站进度条由 `Editorial.astro` 渲染（`#upload-progress`，`transition:persist`），不再放在 `trips.astro` 页面内；上传进行中切换到任意站内页面，进度条与上传脚本都保持，返回 `/trips/` 后由 `sherling:trip-photo` 事件把新照片补进时间线卡片与城市相册。上传对象与进度条节点跨页生命周期绑定，软导航不销毁上传。
- **已有数据**：18 个旅行城市（哈尔滨计划中）；17 个城市有封面照片与原图（`public/trips/originals/IMG_*.jpg`，约 62.2 MB；23 张原图覆盖现有 25 个 WebP 照片，其中 7 张已做人物处理）；广东城市组（广州/佛山/东莞/惠州/深圳/香港/中山）缩小时头像会缩小（14–20px）避免重叠。已确认并校正的时间线：2024 东莞 `t20240711-x` 与深圳 `t20240712-24` 均为 7.12（上午东莞/晚上深圳，`date` 均为 2024-07-12）；2025 杭州 10.3–10.5、南京 10.5–10.7、上海 10.7–10.8（`t20251008-10` 起始日改 2025-10-07）；2026 香港 5.2–5.3（深港往返）、深圳 5.1、5.4；成都 7.16–7.18、九寨沟 7.18–7.20、青海 7.21–7.27。青海段细行程：西宁、青海湖（海北部分）、7.26 岗什卡雪峰（暂无照片，后续补）。`IMG_20251008_092337.jpg`（10.8 编辑、实拍 10.7）按站主纠正归南京 `t20251005-11` 封面，`date` 覆盖 2025-10-07；上海只保留自己的 10.8 封面（v2.31 曾误移入上海，v2.32 已恢复）。
- **已知设计取舍**：宽矮屏左右留白；`map-canvas` 里比例尺/inset 可能和标签重叠属边缘情况。

## 7. 家教（佛山）页

- 8 节课数据在 `src/data/tutoring/2026-12-12.json`，含目标/课堂/作业/提示词/课次。`src/pages/plan/foshan-tutoring.astro` 渲染。
- 题目动效：
  - `AuxFigure`：辅助线分步（p58-2、p58-4、p59-2、p59-3、p18-7、p18-10）；每一步高亮对应线段/角/直角记号，文字+「为什么」；`data-kind` 定义步骤；修复过 `reset` 后「为什么」显示默认提示的残留（已清空）。当前辅助线按钮为纯文字/步骤行。
  - `DynFigure`：动点滑块（p18-7、p18-10、p63-1、p63-2）；数值与提示独立一行避免布局抖动；按钮/播放/重来已改纯文字；P63-1 提示 t=4 / 11/2，P63-2 提示 t=7/3。
  - `TeachFigure` / 备课提示词 / 教学手记（localStorage）等仍在。
- `plan/foshan-tutoring/preview.astro` 是保留的交互预览页（含 12-19 与 12-26 的题目、一题多解与动效，横幅提示 12-26 新增 5 题）；删/并前仍需向站主确认。
- 2026-12-26 教案在 `plan/foshan-tutoring/lesson-1226/`，组件 `src/components/tutoring/LessonPlan1226.astro`；12-19 教案在 `lesson-1219/`。
- 相关文件：`src/pages/plan/foshan-tutoring.astro`、`preview.astro`、`src/components/tutoring/*`、`src/data/tutoring-now.json`。

## 8. 性能方案（已实现 A+E；未做的备选）

- 已实现：
  - CSS 内联（`inlineStylesheets: "always"`，首页 0 个外部 stylesheet 请求）。
  - 城市边界 135KB JSON 仅 `k≥2.2` 懒加载（初始请求 0，放大后 1）。
  - 图片 `loading="lazy"`、`decoding="async"`（时间线封面/城市相册）。
  - v4.3 移除站内链接手动预取；v4.3.bug-fixed 设置 `prefetch: false` 关闭 ClientRouter 自动预取，并在 html/body 加 `overscroll-behavior-y: none` 禁用下拉刷新；保留 ClientRouter 软导航；Service Worker 注册带 `window.__sherlingSwBound` 守卫。
  - Service Worker `public/sw.js`（缓存 `sherling-site-v2`；导航网络优先、`/_astro/` 缓存优先、城市 JSON 缓存并后台刷新）+ 注册。**注意 SW/浏览器缓存会让线上更改需要刷新（或第二次访问）才生效。**
- Cloudflare 图片站已实现（v3.2）：独立 Pages 项目 `sherling-images`（`https://sherling-images.pages.dev`，工程 `cloudflare-images/`）把 23 张旅行原图存到私有 R2 桶 `sherling-website`，通过 Pages Function `/img/<文件名>` 输出；主站 `trips.astro` 的沉浸式预览优先用该站原图，`?download=1` 下载，`PUBLIC_ORIGINAL_BASE` 可覆盖基址，加载失败回退本地 WebP。上传：`cd cloudflare-images && npm run upload`；部署：`npm run deploy`。主站线上「上传图片」上传新照片时也会自动把原图保存到 R2（`POST /upload`，复用 GitHub token 鉴权），并把映射登记进 `trip-originals.json`；本地/局域网测试上传仍只写本地缓存。WebP 缩略图与 `trips.json` 仍在 GitHub Pages。主站 HTML 仍托管 GitHub Pages（文章方案：主站不变、Cloudflare 专存高清图片）；若以后要让文字/HTML 也走 Cloudflare CDN，再按 Cloudflare Pages 完整迁移评估。
- 访问统计（v3.20）：主站走 Cloudflare Pages 图片站 Functions + D1（库 `sherling-analytics`，绑定 `ANALYTICS`）。`POST https://sherling-images.pages.dev/api/hit`（CORS 仅主站/本地来源）按自然日（Asia/Shanghai）记录 PV，并用 `day|IP|UA|HIT_SALT` 的 SHA-256 前 16 字节作为每日访客标识算 UV，不保存原始 IP/UA；`/stats`、`/settings` 服务端也不计入；v4.6 起 `SiteAnalytics.astro` 与 `/api/hit`、`/api/recent` 都会忽略无头浏览器 UA（HeadlessChrome/HeadlessEdg），避免自动化测试再次污染统计；`SiteAnalytics.astro` 在 `Editorial.astro` 的 `<head>` 上报，浏览器 `localStorage` 已设置 `sherling_gh_token` 时不上报 `/api/hit`（站主不计入统计）；v3.21.bug-fixed.1 起只在线上主站 `sherling1024.github.io` 且 `navigator.webdriver` 为假时上报，`/api/hit` 也只接受生产主站 Origin（本地/局域网/Tailscale 预览与自动化测试不计入）。v3.22 起新增匿名访客画像：`SiteAnalytics.astro` 在 `localStorage.sherling_vid` 生成 24 位十六进制随机 ID 并随 `/api/hit` 上报；`/api/hit` 用 `request.cf` 记录国家/省/市、用 UA 归类浏览器/系统/设备，写入 `visitor_profiles` 与 `visitor_hits`（不存原始 IP/UA），`GET /api/visitors`（站长 GitHub Token）供 `/stats/` 的「最近访客」展示，匿名画像一直保留；清除浏览器数据/换设备会变成新访客，旧访客无法补全。`GET /api/stats?days=7` 需 GitHub Token（校验主站仓库 push 权限），返回今日 PV/UV、每日明细、区间 PV 与热门页面 PV；后台页 `/stats/` 不设公开入口（仅直链访问，加 `noindex,nofollow`；无 Token 自动跳设置页）。Cloudflare Pages 独立部署：`cd cloudflare-images && npm run deploy`，修改 Functions 后需重新部署；D1 schema 在 `cloudflare-images/schema.sql`，密钥 `HIT_SALT` 用 `wrangler pages secret put HIT_SALT --project-name sherling-images`。
- 最近浏览（v4.3）：首页展示当前访问者最近 3–5 个去重页面（标题/路径/时间），无记录隐藏；站主用 GitHub token（`/api/recent` 服务端 `canPush` 校验）记为 `owner`，手机与桌面互通；普通访客用本地 `sherling_vid`。D1 表 `recent_visits`（identity/path/title/ts，按 identity+path upsert，每身份保留 30 条），API `cloudflare-images/functions/api/recent.js`（GET/POST，Origin 限制，跳过 `/` 与 `/stats`、`/settings`、`/write` 等；`SiteAnalytics.astro` 上报，站主不写 `/api/hit`）。
- 未实现的可选方案（用户尚未选）：分页（时间线/文章「加载更多」）、静态壳+JSON 渐进渲染、Cloudflare CDN 代理/自定义域名、Netlify。做前先测 TTFB（`curl -w` 看 DNS/连接/TLS/首字节，文本页仅 4–20KB gzip，5–6 秒多半是连接/首包而非体积）。

## 9. 发布/同步流程（务必照做）

**本地开发**
```bash
cd D:\\Users\\22856\\Documents\\deepseek-harness\\default-workspace\\sherling-site
npm run dev -- --host 0.0.0.0 --port 4321   # 本机 http://localhost:4321；手机 http://<局域网IP>:4321
npm run build      # 当前 28 页；可在 .tmp 下用 Edge headless 截图验证
```
- 本地测试默认必须监听 `0.0.0.0`（不要只绑 `127.0.0.1`），并确认防火墙放行 4321，手机真机才能通过局域网 IP 访问；Windows 已有入站规则 `DSH Astro Preview 4321`。经验见 `docs/web-creation-experience.md` 第 6 条。
- 验证脚本常放在 `.tmp/*.mjs`（Edge headless + CDP，截图进 `sherling-site/.shots/`）；截图/大输出不要反复全量读入上下文（省 token）。
- 图片站独立部署（不随主站推送自动发布）：`cd cloudflare-images && npm run upload && npm run deploy`；原图替换后先上传再部署（Function 只依赖 `functions/` 与 R2 绑定，重新部署即可更新 Function）。主站本地测试可设 `PUBLIC_ORIGINAL_BASE` 指向其他地址。`functions/upload.js` 提供 `POST /upload`（需 GitHub token 对主站仓库有 push 权限；单文件 ≤50MB；写 `originals/<安全文件名>`）；主站新照片原图只存 R2、不再进 GitHub 仓库，`scripts/upload-images.mjs` 会跳过本地不存在的原图条目。
- 改动前先读原文；修改后回读/构建/看控制台错误；`git status` 看改动。

**发布（github.com 直连常不稳，优先 API）**
1. 先看远端是否被手机改过：
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File deploy/gh.ps1 commit Sherling1024/Sherling1024.github.io
   ```
   用 `deploy/gh.ps1 api GET "/repos/.../compare/<base>...<remote>"` 看变更；手机常改 `plan-state/embedded-linux-7days.json`、`src/data/thoughts.json`、`trip-labels.json`、`now.json`。**先同步这些文件到本地**（内容 base64 取回写本地），否则整树覆盖会冲掉手机端修改。这一步是站主 2026-12-17 确认的经验第 7 条：上线前必须检查线上新内容并与本地改动整合。
2. 改版本：`src/data/version.json`、`package.json`、`VERSIONS.md`（新功能 +二级号；仅修 bug 用 `.bug-fixed.N`；一级号由站主决定）。纯文档（如本文件）可不升版本。
3. 构建：`npm run build`。
4. 提交本地：`git add -A && git commit -m "..."`（本地 git 可能位于 `D:\Program Files\Git\cmd\git.exe`）。
5. 推送（API 兜底）：`.tmp/push-only.ps1` 或 `deploy/push-api.ps1`（内部：写 `.tmp/files.txt`、`LOCAL_TREE=$(git rev-parse HEAD^{tree})`、`GH_NAME`/`GH_EMAIL`，调 `deploy/push-api.mjs`）。脚本要求 `.git/api-base` 等于当前远端 head（若你已同步远端变更，请把 `.git/api-base` 更新为远端 head），成功后自动更新。它会上传**整棵本地树**给远端，所以本地必须先包含远端最新修改。
6. 打 tag（可选但版本发布要）：
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File deploy/gh.ps1 tag Sherling1024/Sherling1024.github.io vX.Y [sha]
   ```
   （`deploy/tag-release.ps1` 走 git push，网络不通会失败，优先 gh.ps1。）
7. 等 Actions 1–2 分钟，用 `deploy/gh.ps1 api GET "/repos/.../actions/runs?per_page=1"` 或直接抓线上 HTML 验证（`settings/` 版本号、关键文案/类名）。
- 本地 `.git/api-base` 当前为旧远端；**每次推送前先同步**。本地仓库为离线性（无远端 commit 对象），API 发布用 tree/commit API；本地 HEAD 与远端 HEAD 正常会不同但树应一致（CRLF 可能改 SHA）。
- 凭据：发布脚本从 Windows 凭据管理器 `git:https://github.com` 取（用户已有）；不要把 token 打印/写进仓库。
- Pages 源是 GitHub Actions（`.github/workflows/deploy.yml`）；约 1 分钟生效；构建失败去 Actions 看日志。

## 10. 踩坑记录

- `city-bounds-all.json` 体积 135KB，曾默认加载拖慢；现仅放大加载。
- 省/市界线重叠：DataV 各市 ring 单独简化会重影/错位；现用共享 arc 拓扑（同省共享边保留并只画一次，重合省界的市界舍弃）；省份闭环（海南/台湾）必须拆首尾重复点再 DP，否则消失。
- 地图文字发虚：小号中文衬线在 Windows 发虚；改无衬线中文回退栈；标签避让碰撞要注意不要用其他标签的初始占位；不要把 zoom 后的点半径算太大（`.map-label` 用 `0.32/√k`，非 0.2/√k）。
- 缩放点击偏移：`zoomAt` 必须用 `svg.getScreenCTM()` 把屏幕坐标换算到 SVG 坐标，不能按元素 rect 比例；否则点击城市后视图偏到空白。
- `settings.astro` 底部提示独立于卡片，删除「说明」卡片后要保留 `.set-note` 小号灰色样式。
- `AuxFigure` reset 时曾把「为什么」设成默认提示文本，已改回空。
- Service Worker 缓存名 `sherling-site-v2`（v3.8 起；导航网络优先）；大改版后可提升该版本号；HTML 为网络优先，第一次访问可能看到旧版，刷新一次即可。
- 随想/笔记/计划页的输入保存：无 token 时只本地（localStorage）；有 token 才提交 GitHub；不要声称“无 token 也能同步”。
- 站内 token 别贴到聊天或写进仓库；`settings/` 里 `masked` 只显示尾 6 位。

## 11. 近期状态与待办

- v4.10（本次发布）：精确定位引导——地图与日志新增定位帮助卡片（失败/权限拒绝/非 HTTPS/不支持/精度 >500m 自动展开），提供系统/浏览器精确位置设置说明；Android 可跳 Chrome 或复制当前视图链接，`/trips/?view=log` 直达日志；本地移动模拟与 geolocation/旅行日志回归通过，构建 28 页；`package.json` 4.10.0、`version.json` "4.10"。
- v4.9.bug-fixed（已发布）：移动端定位修复——日志页精确定位失败时自动改用网络定位（近似）记录并标注；地图与日志统一高/低精度重试及 HTTPS/权限/超时/内置浏览器不支持提示（Via/微信等可换 Chrome 或系统浏览器）；非 HTTPS 不写定位日志；本地 denied/insecure 场景、v4.7 定位回归、旅行日志流程通过，构建 28 页；`package.json` 4.9.bug-fixed、`version.json` "4.9.bug-fixed"。
- v4.9（已发布）：新增旅行日志（地图/时间线/日志三视图）——公开粗层省市区/地标写入 `src/data/travel-log.json`，私密细层经纬度/街道/POI/图片存 D1 `travel_logs` 与私有 R2 `travel-private/`；独立访问码 `tl_…` 只可读私密日志、站主 GitHub token 可读写；站主进入日志页或地图显示位置时自动记录（5 分钟节流，Nominatim 反查地址）；设置页清除 token 改纸色 Editorial 确认弹窗（取消/Esc/清除）；本地 UI 与 mock 自动记录流程测试通过，构建 28 页。
- v4.8（已发布）：计划编号重排——星闪学习升为计划 01，原嵌入式 Linux、佛山家教、组会、网站优化与更新、临时加班、今天所做的工作依次顺延为 02–07；同步计划总览、相关页面 kicker/description/门禁文案与设置页说明；计划号重排需求已归档到网站优化与更新（计划 05）；本地构建与页面检查通过，构建 28 页；`package.json` 4.8.0、`version.json` "4.8"。
- v4.7（已发布）：桌面红点悬停/点击改为 18px 最近点；定位引入 `--loc` 绿色与图例「当前位置」，60 秒自动关闭，Via 等失败时走 `/api/geo` 网络定位兜底；站长设备定位成功后用 Nominatim 同步首页 `now.json` 的「在」地址（不取门牌号/邮编/小区名，每次点击一次）；计划 04 归档 5 条；本地悬停、定位、60秒、Via 兜底测试通过，构建 28 页。
- v4.6（已归档）：旅行地图定位（方案 A，用户手势触发、仅本地使用、精度圈、离开停止）；桌面非广东/香港头像阈值再提高 100% 至 10.3125（GD+HK 2.75、移动 2.2 不变）；统计防误记（无头浏览器 UA 守卫 + 清理 2026-12-30 测试访客 12 个指纹/20 条 PV&hits/6 条 visitors）；签名点赞（当前+历史，每人每日一次，D1 `signature_likes`，`GET/POST /api/signature-like`）与「往期」改「历史」；计划 04 归档 4 条；本地定位/阈值/签名测试通过，构建 28 页。
- v4.5（本次发布）：桌面端旅行地图红点转头像触发阈值微调——除广东六市与香港外，其余城市在 v3.28 的 3.4375 基础上再提高 50% 至 5.15625（`2.2 × 1.25 × 1.25 × 1.5`）；广东六市与香港保持 2.75，移动端保持 2.2；`avatarKFor(city)` 排除集合加入香港；计划 04 记录并归档；本地阈值测试通过，构建 28 页；`package.json` 4.5.0、`version.json` "4.5"。
- v4.4（已发布）：计划 03/05 改为组内访问码登录，数据迁至 Cloudflare D1/R2 私有存储（`/api/group/*`）；移除公开的旧数据/说明文件；组内访问码仅能读写计划 03/05，不能改站点其他内容；计划 04 已记录；本地 Edge 验证门禁、读写与下载通过，构建 28 页；`package.json` 4.4.0、`version.json` "4.4"。
- v4.3.bug-fixed（已发布）：计划页上下滑动触发浏览器加载进度条修复——关闭 Astro 自动 prefetch（`astro.config.mjs` `prefetch: false`）并在 `Editorial.astro` 的 html/body 加 `overscroll-behavior-y: none`，阻止下拉刷新/回弹触发重新加载；`docs/web-creation-experience.md` 新增设计哲学第 13 条：所有渠道提出的网站优化与更新计划完工后必须存档，作为历史足迹；本次需求已归档至计划 04。`package.json` 4.3.bug-fixed、`version.json` "4.3.bug-fixed"。
- v4.3（已发布）：首页「继续浏览」与访问体验修复——首页计划入口改为按身份展示最近 3–5 个去重页面（站主 GitHub token 跨设备 `owner`，普通访客本地 vid；D1 `recent_visits` + `/api/recent`）；移除手动页面预取修复浏览器加载进度条；移动端旅行地图广东/香港重叠区按触点选最近城市；计划 04 中访客审计、地图去重、进度条、首页推送四项完成并归档；`package.json` 4.3.0、`version.json` "4.3"。
- v4.2.bug-fixed（已发布）：AI 批改适配 Workers 免费计划——默认模型改为 `@cf/qwen/qwen2.5-7b-instruct`，依次回退 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`、`@cf/meta/llama-3.1-8b-instruct-fast`（解析失败也会试下一个，`AI_MODEL` 仍可覆盖）；线上真实作答 + AI 批改验证通过（命中 llama-3.3-70b，80 分/掌握），测试作答已清理；`package.json` 4.2.bug-fixed、`version.json` "4.2.bug-fixed"。
- v4.2（已发布）：计划 07「星闪学习」交互式作答与 AI 批改——每个主题可展开答题框、提交答案并查看参考要点；作答存 D1 `study_attempts`（`/api/study-attempts`），AI 批改走 Cloudflare Workers AI binding `AI`（`/api/study-grade`，默认 `@cf/deepseek-ai/deepseek-v4.1-flash-1214`，支持 `AI_API_KEY` 回退）；页面新增复习进度条、累计作答次数/平均分与待复习数；3 个起始主题补充 `keyPoints`；`npm run build` 28 页通过，Edge headless 与 Node 函数测试通过，D1 远程迁移/Pages 部署完成；`package.json` 4.2.0、`version.json` "4.2"。
- v4.1（已发布）：计划 07「星闪学习」新增只读学习资料库（6 篇：3 官方 + 3 实战）与 3 个起始复习主题；主题通过可选 `sources` 关联资料并在卡片上显示链接；数据文件 `src/data/nearlink-materials.json`、`src/data/nearlink-study.json`；`package.json` 4.1.0、`version.json` "4.1"；`npm run build` 28 页通过，Edge headless 验证通过。
- 已完成并上线：v2.24.bug-fixed.2（全站按钮纯文字/图标、冗余说明删除、设置页说明改灰小字、地图字体中西混排、安阳/鹤壁&珠海/澳门标签修复、随想增删改、旅行地图一屏/比例尺/城市相册标签可编辑、A+E 性能优化）。更早版本见 `VERSIONS.md`。
- v2.34（本地历史）：处理 7 张旅行照片中的人物：0917 佛山裁上（仅原图，WebP 原本无人物）、1013 佛山/1207 深圳裁下、1019 广州裁左；0422 中山/0502 深圳（含玻璃反射人脸）/0629 沈阳只模糊人脸；同步重建 6 张 WebP 并更新 `trip-originals.json` 大小，未使用 AI 擦除。
- v2.35（本次发布）：只保留人脸模糊（0422/0502/0629）与佛山竖屏 0917 的裁切；恢复 1013/1019/1207 原图与 WebP；移除组会周报/设置页的本地测试 token 逻辑。
- v4（本次发布）：网站大幅精简——删除全部文章与文章页、写文章入口、清单页；顶部导航统一为 首页/计划/旅行/关于；隐藏 RSS 入口（保留空 `/rss.xml`）；2026-12-17 两篇网站计划文章迁移为计划 04 的 13 条存档记录，v4 需求整理后直接存档到计划 04；首页移除「最近写的」；`package.json` 4.0.0、`version.json` "4"、构建 28 页通过。
- v3.30（已发布）：新增计划 07「星闪学习」每日重复学习系统（公开阅读；今天复习 + 学习地图；记得/模糊/忘了按天记录，间隔 1/3/7/14/30/60 天；新主题与模糊/忘记次日再复习；空框架数据 `src/data/nearlink-study.json`）；新增 Cloudflare 代理 `cloudflare-images/functions/api/study.js` 并在 GitHub 网络失败时回退；计划总览共 7 项；`npm run build` 43 页通过，Edge headless 空态/复习/增改删/移动端/计划列表测试通过。
- v3.29.bug-fixed.1（已发布）：修复组会周报 PPTX 下载失败——浏览器直连 `raw.githubusercontent.com` 时附件响应无 `Access-Control-Allow-Origin`，被 CORS 拦截；`attachmentBytes` 改为先走 GitHub Contents API raw（带 token），失败回退 jsDelivr，不再用 raw.githubusercontent.com；下载失败显示具体原因。上传/下载/回退回归测试与 42 页构建通过。
- v3.29.bug-fixed（已发布）：计划 06「今天所做的工作」的 GitHub 请求增加 Cloudflare 代理回退——`src/pages/plan/today.astro` 的 `ghFetch` 先直连 `api.github.com`（8 秒超时），网络失败或超时后改走 `https://sherling-images.pages.dev/api/today`；新增 `cloudflare-images/functions/api/today.js`，校验来源与 token 的 push 权限，仅代理 `src/data/today.json` 的 GET/PUT；两条路均失败时提示「网络请求失败，请检查网络后重试」。
- v3.29（已发布）：计划 05「临时加班」新增图片上传入口（日志挂图 + 页面独立图片区），图片支持可选标签与 12 栏网格自由排版（拖拽/← → 重排、一次保存）；图片以存档代替删除，删除日志时其图片自动转入页面图片存档，可查看来源并恢复；新增计划 06「今天所做的工作」空页面骨架（文本+多图/标签、写一条、编辑/删除），数据 `src/data/today.json` 当前为空，计划总览共 6 项。
- v3.28（已发布）：桌面端非广东城市红点转头像的触发阈值在 v3.27 的 2.75 基础上再提高 25% 至 3.4375（`2.2 × 1.25 × 1.25`）；广东六市保持 2.75，移动端保持 2.2；阈值逻辑统一为 `avatarKFor(city)`。
- v3.27（已发布）：桌面端地图红点切换为具体城市头像的缩放触发阈值由 2.2 提高 25% 至 2.75（移动端仍为 2.2）；`clearHover()` 同步按桌面阈值隐藏低倍率悬停头像；城市名标签仍在 2.2 显示；桌面/移动阈值测试与地图回归通过。
- v3.26（已发布）：地图详情改为空闲预取 + 渐进构建（`city-bounds-all.json` 的 979 条 `d` 子路径与 168 条 `special` 子路径按 `M` 边界分块为 14 + 3 条 path，354 个城市标签每批 32 个创建），拖动/捏合期间暂停构建、手势结束继续；详情加载不再阻塞用户放大/拖动，首屏地图加载、首次交互与切回地图时触发预取；桌面端交互保持不变；移动/桌面回归全部通过。
- v3.25.bug-fixed.3（已发布）：修复移动端地图拖动不跟手——单指拖动仅 rAF 更新 viewBox，超过 5px 阈值即隐藏标签/头像（`.zooming`），不再逐帧重排 `.map-avatar`；双指捏合改用以手势起点为基线的计算，支持双指中点平移、缩放，松开一指后剩余手指可继续拖动平移；触摸 pointerdown 先 flush viewBox/CTM；桌面端保持 v3.25 行为；移动/桌面回归全部通过。
- v3.25.bug-fixed.2（已发布）：修复移动端连续捏合的缩放中心偏移（屏幕原点直接取 `getScreenCTM().e/f`，不再重复叠加 viewBox 原点）；移动端 `.map-avatar` 不再拦截指针（点击穿透到 `.dot-hit`），头像仍可点击；touch `pointerdown` 刷新 CTM 缓存；移动端点击、相册/沉浸预览、捏合/拖动与桌面端回归全部通过。
- v3.25.bug-fixed.1（已发布）：桌面端地图交互回退到移动端改动前的 v3.25（`870c048`），与移动端交互完全解耦；移动端保留 12px 热区/城市名/头像/浮层点击修复，并新增 `zoomAtTouch` + `applyTouchFast` 的 rAF 合并渲染（捏合与拖动不重排标签/头像，手势结束再完整 `apply()`）；CSS 移动规则限定 `@media (pointer: coarse)`；修复桌面端被移动改动影响的点击判定与浮层事件。
- v3.25.bug-fixed（已发布）：移动端旅行地图点击修复——`.dot-hit` 12px 屏幕热区、城市名/城市头像可点击、南海诸岛与比例尺不拦截；仅轻微移动不判为拖动；打开城市后的短窗口内拦截命中城市相册的合成 click，修复随机直接进入沉浸式浏览；移除 `?mapfix` 测试参数，正式采用方案 3。
- v3.25（已发布）：页脚「笔记」入口替换为「待办」并指向新的独立待办页 `/todo/`；新增 `/todo/` 页面与 `src/data/todos.json`；13 条视频推送待办（56 个视频）从 `src/data/site-updates.json` 迁移至 `todos.json`，网站优化页保留 19 条存档；原 `/notes/` 页面保留，仅移除页脚入口；全站可执行脚本继续遵循 `data-astro-rerun` 约定。
- v3.24（已发布）：计划总览新增 05「临时加班」并新增二级日志页 `/plan/temp-overtime/`；日志按时间倒序、`[YYYY-MM-DD HH:MM]正文` 形式展示；支持站内通过 GitHub token 新增（自动时间戳）、就地编辑与删除；数据存 `src/data/temp-overtime.json`；首条记录为 2026-12-28 17:15 不研究集中器和卡扣式传感器的原因。
- v3.23（已发布）：启用 Astro `ClientRouter` 软导航；上传进度条移到 `Editorial.astro` 全站持久层（`#upload-progress` + `transition:persist`），切页不再销毁上传与进度条；全站可执行脚本加 `data-astro-rerun`，计划纵线与星闪周报的模块脚本改经典内联，周报增加 `astro:before-swap` 清理与异步 DOM 存活检查，设置页补 DOM 守卫；回到旅行页后补照片到卡片与相册。
- v3.22（已发布）：新增「最近访客」匿名画像——`visitor_profiles`/`visitor_hits` 表、`localStorage.sherling_vid` 持久匿名 ID、`/api/hit` 记录地区与设备归类、`GET /api/visitors`（站长鉴权）、`/stats/` 最近访客列表与展开明细；不存原始 IP/UA，不登录、不能识别真实身份，数据一直保留。
- v3.21.bug-fixed.1（已发布）：访问统计防误计——`SiteAnalytics.astro` 只在线上主站 `sherling1024.github.io` 且非自动化浏览器时上报；`cloudflare-images/functions/api/hit.js` 只接受生产主站 Origin（本地预览/局域网/Tailscale 与无头测试不计入）；清理 D1 中 2026-12-27 的 22 条测试 PV/1 个测试访客指纹与 2026-12-28 的 2 条测试 PV/1 个测试访客指纹。
- v3.21.bug-fixed（已发布）：首页签名隐藏「签名」标签、正文改强调色 `var(--accent)`；补回「知我者」后的逗号，清理误入往期的记录，仅保留 2026-12-27 一条。
- v3.21（已发布）：首页「现在」下新增「签名」行与往期展开；站主点击签名就地编辑（Enter/失焦保存、Esc 取消），保存时经 GitHub Contents API 写 `src/data/signatures.json`（新签名前插，旧签名入往期）；访客点击签名或日期/「往期」展开，往期左侧 1px 普通纵线；本地预览编辑存 `localStorage`；初始仅一条 2026-12-27「知我者谓我心忧；不知我者，谓我何求。」，示例签名已清。
- v3.20.bug-fixed（已发布）：移除全站页脚「统计」入口（普通访客无法从页面发现统计后台，`/stats/` 仍可直链访问）；`/stats/` 加 `noindex,nofollow`。
- v3.20（已发布）：新增网站访问统计（UV/PV）：`cloudflare-images` 新增 `/api/hit`、`/api/stats`（D1 `sherling-analytics`，`ANALYTICS` 绑定，`HIT_SALT` 密钥），主站新增 `SiteAnalytics.astro` 在全局布局上报（有 GitHub Token 的站主本机跳过）、`/stats/` 后台页（GitHub Token 鉴权，今日 PV/UV、近 7/14/30 天 PV、日均 UV、每日明细、热门页面），页脚曾加「统计」入口（v3.20.bug-fixed 已移除）。
- v3.19（已发布）：新增 2026-12-26 家教作业讲评教案 `/plan/foshan-tutoring/lesson-1226/`（5 题：P63·1–2、P64·1–2、典中点 P18·9），含 120 分钟时间表、每题建系法/传统几何法教程、方法对照、板书提问、易错点、当堂检测、课后作业、家长反馈；`DynFigure` 新增 P63 动点演示，P64 与典中点配辅助线分步；交互预览与 `TutoringBody` 课次列表同步加入 12-26。
- v3.18.bug-fixed.3（已发布）：首页「计划」「最近写的」粗下划线取消 Canvas 动态量测，改纯 CSS 微调（左缩进 0.02em、宽度 `calc(100% - 0.215em)`，剔除末尾字距与字形留白），左右与文字齐平；去掉内联量测脚本。
- v3.18.bug-fixed.2（已发布）：首页「计划」「最近写的」红色粗下划线按字形实际墨迹范围绘制（Canvas 量测 `actualBoundingBoxLeft/Right`，写入 `--ul-left`/`--ul-width`），剔除末尾字距，左右与文字平齐不外溢；3px 厚、紧贴文字下方与点击进入全部列表不变。
- v3.18.bug-fixed.1（已发布）：首页「计划」「最近写的」红色粗下划线改为紧贴文字基线下方绘制（文字下划线，3px，offset 2px），长度与文字等宽，点击进入全部列表交互不变。
- v3.18.bug-fixed（已发布）：首页每条内容的细『纵』线拆分为独立短线段，与文字等高且上方不留空；栏目标题红色粗下划线只划在文字下方（不再横穿整列），点击下划线进入全部列表。
- v3.18（已发布）：首页「计划」「最近写的」栏目标题下方改为红色粗下划线（3px，点击进入对应全部列表，「全部 →」文字移除）；删除第一层粗『纵』线，第二层条目普通『纵』线保留。
- v3.17.bug-fixed（已发布）：移除首页「计划」「最近写的」两个栏目标题下方的横线；第一层粗纵线、第二层普通纵线与三色渐变保持不变。
- v3.17（已发布）：首页「计划」「最近写的」两个第一层栏目改用粗『纵』线，栏内具体条目作为第二层改用普通『纵』线；移除同层级条目间的横线；纵线保留三色渐变交互。
- v3.16（已发布）：计划总览纵线统一长度改由 `resolveRailHeight` 显式自适应（当前最长计划为标准；更高新计划抬高、更矮保持；无 JS 时 CSS Grid 兜底）；文章阅读页与写文章预览的 Markdown 分割线由横改纵（1px 居中短竖线，`--rule`）；新增 `src/lib/plan-rail.js`。
- v3.15.bug-fixed（已发布）：计划总览四个计划项统一等高（`grid-auto-rows: 1fr`，桌面 85px / 手机 71px），左侧纵线长度一致；其余交互不变。
- v3.15（已发布）：计划总览四项改左侧纵线三色渐变，去掉「进入 →」，点文字直接进入；`docs/web-creation-experience.md` 新增内部术语「横 / 纵 / 三色渐变」定义与使用约定。
- v3.14（已发布）：全站文本/内容页统一「线栏」风格（设置、随想、网站优化与更新、写文章、清单、项目、组会换 token 输入；首页「现在」加「在看」）；组会周报与星闪随记每周三 23:59 后自动归档到过往记录；新增大明王朝1566 人物关系图 `/projects/daming-1566/`；按用户要求直接推送，构建 37 页，Edge headless 验证通过。
- v3.13（已发布）：已发布的星闪随记正文改为可直接编辑（沿用左侧竖线字段与三态渐变，聚焦时线条高亮）；输入即更新并标记待同步，失焦规范化保存、Ctrl/Cmd+Enter 提交、粘贴为纯文本；保留原发布时间与排序，按 `updatedAt` 与云端合并，删除逻辑不变；按用户要求直接推送、未做本地浏览器测试，构建通过。
- v3.12.bug-fixed.1（已发布）：星闪随记去掉所有写按钮（顶部「写随记 →」与区块「写随记」）、发布/取消按钮、「共 N 条」计数与空状态提示；区块只保留标题、始终可见的留空输入行（复用 `nl-edit` 线条与三态渐变）和随记列表；输入行失焦或 Ctrl/Cmd+Enter 自动保存并清空，继续留空；数据与加密逻辑不变；按用户要求直接推送、未做本地浏览器测试，构建通过。
- v3.12.bug-fixed（已发布）：星闪随记改为与本周进展/卡点/下周计划一致的左侧竖线字段风格，时间作为栏目小标题，去掉卡片边框与列表横线；输入框和随记竖线沿用三态渐变（默认 `--rule` → 悬停 `#c08a70` → 聚焦/删除确认 `--accent`），删除确认时整条竖线强调；数据与加密逻辑不变；按用户要求直接推送、未做本地浏览器测试，构建通过。
- v3.12（已发布）：星闪研究周报页内新增独立「星闪随记」区块（顶部与区块标题各有入口，可发布/倒序查看/两段式删除），数据加密存入周报状态 `notes`、与随想 `/thoughts/` 完全独立，移除 v3.11 的 `/thoughts/?new=1` 链接；状态合并支持 notes（墓碑防复活）；按用户要求直接推送、未做本地浏览器测试，构建通过。
- v3.11（已发布）：星闪研究周报页顶部新增「写随记 →」入口，进入随想页并自动展开「写一条」表单；无 token 时由全站统一引导跳设置页并返回继续写；按用户要求直接推送、未做本地浏览器测试，构建通过。
- v3.10（已发布）：旅行图片上传进行中「上传图片」入口保持可用，可继续选下一批；新批次补完标签后进入上传队列，等当前批次串行上传结束后自动开始，不并发、不覆盖；弹窗打开时隐藏进度条、关闭后恢复；本地队列流程经 Edge headless（390×844）验证通过（上传中点入口仍弹出选择器、第二批弹窗、加入队列提示、三张全部保存且标签正确）。
- v3.9（已发布）：旅行图片上传支持一次多选（浏览器选择器与手机端小米相册/MT 管理器经系统文件页两条通道均加 `multiple`），移除手机端浏览器来源选择弹窗、点「上传图片」直接进选择器；多张图片一次弹窗：统一日期/标签同步全部，逐张可修改/移除，标签不同时统一标签留空；单张完整信息仍直接上传，缺信息沿用原弹窗；进度条按「第 i/n 张」显示，弹窗打开时隐藏；本地批量上传与单张流程经 Edge headless（390×844、1280×900）验证通过。
- v3.8（已发布）：网站优化与更新页删除模式改点条目右侧「×」删除（两段式仍保留）；编辑/删除/存档/恢复/发布后显示「已提交，正在发布…」并轮询线上（约 1 分钟生效，超 3 分钟提示刷新）；Service Worker 缓存升 v2、导航改网络优先并主动 update。旅行图片上传手机端选图入口改为「小米相册 / MT 管理器」→ 系统文件页，提示从左上角 ≡ 选「相册」（小米相册）或「选择」（MT 管理器）；桌面与 iOS 仍直接打开系统文件/相册选择器；手机真机（Redmi Note 12 Turbo / Via）已用 adb + adb reverse 实测两条入口选图到上传成功。
- v3.7（已发布）：旅行图片上传加百分比进度条（分步骤：压缩、原图上传、图片上传、记录/标签保存、刷新相册）；手机端上传前先选图片来源（相册 / 文件管理 / MT 管理器 / 取消），文件入口不带 `accept` 以便进入 MT 管理器，图片校验兼容无 MIME 时按扩展名判断；网站优化与更新页删除模式加提示文案与悬停删除线（删除逻辑经模拟 GitHub 写入验证正常）。
- v3.6.bug-fixed（已发布）：按 2024 北师大版官方教材修订 9 题「一题多解」：每题两种解法加「课本依据」；建系法按教材工具标注可行/仅部分可用/不推荐及原因（八上 P54–74 无两点距离、中点坐标、斜率、直线方程等公式）；传统几何法为主推；p60-7 改中位线并重绘分步图，p61-3 补旋转全等，p161-1 第(3)问改平移+全等，p17-4 改构造全等。
- v3.6（已发布）：佛山家教页新增 2026-12-19「平行四边形的性质与判定综合」9 题，附基础图与分步图；每题增加「一题多解」（建系法 + 传统几何法，标明考场推荐度；不适合建系的说明原因）；交互预览支持 9 题分步演示。
- v3.5（已发布）：旅行图册浏览顺序改为地点按最近浏览时间从新到旧、同地点照片相邻，地点内按日期从新到旧；相册标签/日期以线上 `trip-labels.json` 为准，本地旧缓存不再覆盖线上值（修复岗什卡雪峰标签显示）；移动端地图单击进图册、点图进沉浸预览。
- v3.4.bug-fixed（已发布）：存档图标改为与 `+`、垃圾桶一致的线性 SVG 软盘图标，统一热区并居中对齐。
- v3.4（已发布）：随想/站点优化与更新支持存档与待办/存档视图，表单移到工具下方；移动端地图红点单击直接进城市相册、相册点图进沉浸预览；新增 `scripts/site-ops/`（线上领取/QQ 提醒/在线存档）及 DSH 定时巡检（每天 12:00、18:00、20:00），站主审核后才推送上线。
- v3.1（已发布）：移动端方案 2 排版（≤640px 17px/1.85、左右 20px、导航 14px）、计划页移动端收紧；Linux 计划进度显示总数；沉浸式移动端关闭热区再缩小 30%；退出灯箱回到最后浏览城市二级页；组会竖线三态渐变；随想与网站更新页操作图标移到标题右侧；本地测试默认开放局域网访问；开发经验新增第 7 条（上线前先检查并整合线上新内容）。远端已有更新已同步整合：`now.json`、`thoughts.json`、`site-updates.json`、`plan-state/embedded-linux-7days.json`、`plan-state/nearlink-weekly.json`。
- v3.0（已发布）：计划页精简+网站优化与更新入口；Linux 提示词展开箭头、随想直接点击编辑与图标重绘、组会竖线悬停色、发布状态位置、全站 Ctrl/Cmd+A 作用域、旅行跨图册连续预览与首尾提示、关闭热区/图标放大；新增 Markdown 示例文章。
- v2.33（本地历史，尚未推送）：沉浸式预览横图在桌面横屏（3200×2000、1920×1080）以 `object-fit: cover` 居中裁切铺满，无黑边；竖屏/正方形照片不裁切；手机竖屏暂不处理交互与裁切。
- v2.32（本地历史，尚未推送）：南京恢复 `IMG_20251008_092337.jpg` 归属并覆盖日期 2025-10-07，上海保留自己的 10.8 照片；照片大图改为沉浸式预览（Fullscreen API 进入电脑全屏，不可用时回退视口铺满），隐藏交互：右上角 `×`、右下角纯文字下载原图与两位小数 MB、左右 10% 边缘切换同城市相册（佛山 4 张用例）、底部 3 秒操作提示；未使用带边框按钮。
- v2.31（本地历史，尚未推送）：校正东莞/深圳（2024-07-12 上午/晚上）、杭州/南京/上海（2025-10-07~10-08）、港深、成都/九寨沟/青海时间线与照片归属；城市相册日期支持按 WebP 文件名时间戳推断（`trip-labels` 的 `date` 优先）；其中南京照片曾误移入上海，已在 v2.32 恢复。
- v2.30（本地历史，尚未推送）：旅行照片放大查看原图，灯箱右下角可下载原图并显示两位小数 MB 大小；时间线封面也可点开原图灯箱；23 张旅行原图来自「小米互传」批次，新增 `src/data/trip-originals.json`。
- v2.28（本次本地改动，尚未推送）：旅行页新增图片上传。城市 gallery 页「返回地图」旁有「上传图片」，时间线 2027 上方也有入口；图片在浏览器转 WebP（追加到 `src/data/trips.json` 并更新封面）。本地/局域网预览走本地测试模式（`sherling_trip_local_photos_v1`），正式线上（或 `?upload=remote`）上传到 `public/trips/` 并提交 `trips.json`。
- v2.27（已发布）：组会周报新增「汇报 PPT」：每周一份、只传 `.ppt/.pptx`（上限 50 MB），手机/电脑都可点击上传；文件字节用独立随机密钥加密后放进公开仓库 `nearlink-files` 分支的 `files/<32hex>.bin`，文件名/密钥/路径随周报状态一起加密；支持替换、下载解密恢复原文件名；未设置 token 自动跳设置页。另将周报字段标题字号提高 30%（0.72rem → 0.94rem），并修复编辑与在途推送可能互相覆盖的竞态。
- v2.26（已发布）：计划页新增第三项「组会：星闪研究进度汇报（FWM 老师）」并链接到 `/plan/nearlink-weekly/`；周报以密文写入 `plan-state/nearlink-weekly.json`，复用全站 token 解密/保存，支持本机缓存、离线保留、冲突合并与换 token 后旧 token 迁移。全站统一未设置 token 的入口：顶部 toast「您还未设置Github Token哦，先去设置一下吧。1秒后自动弹至设置页」+ 1 秒后跳设置页并聚焦输入框，保存后返回刚才的目标页面；token 无效/过期同样跳设置页。
- `docs/context.md` 由当前会话维护并随本次发布同步（线上可读）。
- 仍待处理/待决定：
  - 手机真机（Via）测试暂缓（站主曾要求先不管手机；以后需真机测试时按约定发线上测试入口或让手机接入同网段）。
  - 旅行地图宽矮窗口左右留白的取舍（已告知，等站主决定是否允许滚动/裁切）；`plan/foshan-tutoring/preview.astro` 测试页是否保留待定。
  - 性能备选（分页/静态壳+JSON/CDN）未做；如站主再抱怨加载慢，先量 TTFB 再选。
  - 新对话开始前，先看 `deploy/gh.ps1 commit` 的远端 head 是否已比本文件记载更新（手机可能在 `plan-state` / `thoughts` 改过）。

## 12. 新对话怎么接

1. 读 `docs/context.md`、`docs/web-creation-experience.md`、`README.md`、`VERSIONS.md`。
2. `cd sherling-site && git status --short && cat .git/api-base`；`deploy/gh.ps1 commit ...` 看远端是否领先，领先就同步手机改过的 JSON。
3. 对开放性需求先给 2–5 个方案 + 推荐，等用户拍板再做（站主明确要求）。
4. 改完本地构建 + 截图/自动验证；推送前同步远端、升版本（非纯文档时）、API 推送、打 tag、等 Actions、线上验证。
5. 省钱/省上下文：一个任务一个对话；大文件不整篇反复读，用 grep/行范围；截图少而准；阶段性总结压缩；不要重复粘贴大段日志。
