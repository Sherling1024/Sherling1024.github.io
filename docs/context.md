# 站点上下文（交接）

> 用途：新对话开头读这份 + `docs/web-creation-experience.md`，即可快速接手，不必翻旧对话。
> 记录时间：2026-12-16。站点当前版本：**v2.26**（本次发布：星闪组会周报 + 统一 GitHub Token 引导；之后若已发布新版本，以 `VERSIONS.md` 和 `deploy/gh.ps1 commit` 为准）。
> 线上：<https://sherling1024.github.io/>　仓库：<https://github.com/Sherling1024/Sherling1024.github.io>

## 1. 项目概览

- 个人站（Sherling），Astro 静态站，使用主题 A（纸感 Editorial，`src/themes/Editorial.astro`）。**没有后端、数据库或评论系统**。
- 站内可写文章、改「现在」、写随想、改清单/项目/旅行/计划/家教、给旅行照片起标签等：全部通过浏览器里的 GitHub token 调 GitHub Contents API 写仓库 JSON，GitHub Actions 自动构建部署（约 1–2 分钟）。
- 设计基调：纸色 `#faf8f2` 左右、深墨文字、红棕强调色 `#a13a27`；中文字体为衬线风格（Iowan/Georgia/宋体栈）；地图标签用无衬线中文回退（见 §4）。
- 站点语言：中文；英文仅用于代码/标识符/命令。

## 2. 路由与页面

| 路由 | 文件 | 用途 |
|---|---|---|
| `/` | `src/pages/index.astro` | 首页：左「欢迎来到 Sherling 的个人网站！」「这里是Sherling的数字秘密花园。」+ 现在；右计划、最近写的 |
| `/plan/` | `src/pages/plan/index.astro` | 计划总览（无大标题，只有「计划」+三行列表；第三项进入 `/plan/nearlink-weekly/`） |
| `/plan/nearlink-weekly/` | `src/pages/plan/nearlink-weekly.astro` | 每周三 FWM 老师组会周报：5 分钟骨架、本周记录、过往记录；内容用 GitHub token 加密同步 |
| `/plan/embedded-linux-7days/` | `src/pages/plan/embedded-linux-7days.astro` | 嵌入式 Linux 七天计划（勾选/笔记/提示词/词条抽屉/同步） |
| `/plan/foshan-tutoring/` | `src/pages/plan/foshan-tutoring.astro` | 佛山市初三数学家教页（8 节课、AuxFigure/DynFigure 动效、题目卡片） |
| `/plan/foshan-tutoring/preview/` | `src/pages/plan/foshan-tutoring/preview.astro` | 带「交互测试页（未上线）」横幅的保留测试页（尚未清理，删/并前先确认） |
| `/trips/` | `src/pages/trips.astro` | 旅行：默认地图、时间线两词切换；城市 gallery；顶部无标题，底部纯文字词切换 |
| `/writings/` | `src/pages/writings/index.astro`、`[slug].astro` | 文章列表与详情（Markdown 渲染、代码卡、`[[term]]` 词条链接） |
| `/thoughts/` | `src/pages/thoughts/index.astro` | 随想：列表 + 就地加/改/删；数量「共 N 条」；+、铅笔、垃圾桶图标 |
| `/list/` | `src/pages/list/index.astro` | 清单（书/影视/音乐），纯文字筛选；无说明段 |
| `/projects/` | `src/pages/projects/index.astro` | 项目列表 |
| `/notes/` | `src/pages/notes/index.astro` | 计划页笔记总览 |
| `/about/` | `src/pages/about.astro` | 关于 + 联系方式（QQ 企鹅+号码可点复制，B 站图标点跳 App/桌面 Web，GitHub 黑图标链仓库） |
| `/write/` | `src/pages/write.astro` | 写/改/删文章 |
| `/settings/` | `src/pages/settings.astro` | token、连接状态、版本号、少量灰色小字说明 |
| `/glossary/`、`/glossary/[term]/` | `src/pages/glossary/*` | 词条页（目前只有 `rm`） |

## 3. 关键文件

- `src/data/posts.json` — 文章；`content.ts` 读取、渲染、站点信息。
- `src/data/content.ts` — 站点信息 `site`（站名/联系/关于/页脚等）。
- `src/data/now.json` — 首页「现在」三行（在学/在读/在）。
- `src/data/thoughts.json` — 随想（id、text、ts 时间戳；按时间倒序，记录精确到秒）。
- `src/data/projects.json` — 项目；`src/pages/list/index.astro` 里的清单数据在该页内。
- `src/data/trips.json` — 旅行（城市、日期、状态 `plan/booked/visited`、cover、photos）。
- `src/data/trip-labels.json` — 旅行城市 gallery 里每张照片的标签（键 `tripId:index`，默认占位 `test`）。
- `src/data/now.json`、`src/data/media.json`、`src/data/glossary.json`（词条，含 `rm`）、`src/data/version.json`（页面显示版本）。
- `src/data/china-map.json`（34 省界）、`china-cities.json`（城市中心）、`cities.json`、`city-bounds.json`（18 旅行城市 + 省会/首府特殊轮廓 `capitalProv`）、`public/city-bounds-all.json`（370 个地级行政区界线，仅 k≥2.2 时懒加载）。
- `src/data/tutoring/2026-12-12.json`、`tutoring-now.json` — 家教课次/题目/动效配置。
- `src/components/tutoring/` — `AuxFigure.astro`（辅助线分步）、`DynFigure.astro`（动点滑块）、`QuestionCard.astro`、`TeachFigure.astro`、`TutoringBody.astro`。
- `src/components/ContactLinks.astro` — 关于页联系方式图标（QQ/B 站/GitHub）。
- `src/components/TokenGate.astro` — 全站 token 未设置引导：`window.SherlingAuth`（`token` / `needToken` / `goSettings` / `showToast`），拦截 `a[data-needs-token]`，顶部 toast + 1 秒后跳 `/settings/?next=...#token`。
- `src/lib/markdown.ts` — 零依赖 Markdown 渲染：支持标题/列表/引用/代码块/粗体/链接；实现了「代码卡」（可有语言标签、行号、深色、复制、下载）与 ```` ```output ```` 折叠「预期输出」，以及 `[[词条]]` 链到 `/glossary/<term>/`。
- `src/lib/nearlink-weekly.js` — 星闪组会周报的 PBKDF2 + AES-GCM 加解密、周日期与状态合并工具（页面与 Node 测试共用）。
- `src/themes/Editorial.astro` — 在用主题，含全局内联：token 状态读取、站内链接 hover/focus/touch 预取、Service Worker 注册。
- `public/sw.js` — Service Worker（缓存名 `sherling-site-v1`；导航 SWR、`/_astro/` 缓存优先、城市 JSON SWR）。改版后如需强制更新可提升缓存名。
- `astro.config.mjs` — `site: "https://sherling1024.github.io"`、`trailingSlash: "always"`、`build.format: "directory"`、`inlineStylesheets: "always"`、`vite.server.port: 4321`。
- `deploy/` — `gh.mjs`/`gh.ps1`（GitHub API 封装：commit/ref/tag/untag/runs/pages/workflow 等）、`push-api.mjs`/`push-api.ps1`/`push.ps1`（推送兜底）、`tag-release.ps1`（直连 git，网络不通时会失败）、`check-publish.ps1`、`check-parity.mjs`。
- `docs/web-creation-experience.md` — 站主已确认的网页设计经验（5 条）与 AI 候选的审核规则（AI 候选先给站主审核，批准后才写进去）。
- `docs/context.md` — 本文件。

## 4. 存储、token 与同步

**GitHub token**
- 站内 token 存浏览器 `localStorage` 的 `sherling_gh_token`（全站共用；`/settings/` 管理）。
- 建议 Fine-grained token：仅 `Sherling1024.github.io` 仓库，Contents 读写，90 天有效。
- 只存在浏览器，不上传、不进仓库、不写进聊天。
- 写入仓库均通过 `api.github.com` Contents API；无 token 时部分功能只留本地。
- 未设置 token 时，需要 token 的入口由 `TokenGate` 统一提示「您还未设置Github Token哦，先去设置一下吧。1秒后自动弹至设置页」，1 秒后跳 `/settings/?next=...#token` 并聚焦输入框；保存后返回目标页。token 无效/过期同样跳设置页。

**localStorage key（已验证）**
- `sherling_gh_token` — 全站 GitHub token
- `sherling_write_draft` — 写文章草稿
- `sherling-plan-embedded-linux-7d` — 计划页勾选/笔记等本地状态（另有 `-ts` 时间、笔记 key）
- `sherling-plan-notes-embedded-linux-7d` — 计划页笔记
- `sherling_trip_labels_v1` — 旅行照片标签本地缓存
- `sherling-plan-nearlink-weekly-v1` — 组会周报本机密文缓存（含 dirty 标记，token 派生密钥加密）
- 前端 `src/data/version.json` / `package.json` / `VERSIONS.md` 版本同步（当前 2.26）。

**仓库内可写 JSON（手机端也会改，推送前必须先看远端）**
- `src/data/thoughts.json`、`src/data/trips.json`、`src/data/trip-labels.json`、`src/data/now.json`、`src/data/projects.json`、`src/data/posts.json`、`src/data/glossary.json`。
- `plan-state/embedded-linux-7days.json` — 计划页跨设备同步（手机端经常只改这个文件！推送前务必同步远端，否则整树覆盖会冲掉）。
- `plan-state/nearlink-weekly.json` — 组会周报密文（包含 `salt` / `iv` / `ct`，用全站 GitHub token 作口令解密；网页内可写，不要手改内容）。
- `state/tutoring-now.json`（若存在）/`src/data/tutoring-now.json` — 家教页当前状态。

## 5. 交互与设计约定（已确认）

1. **少按钮**：交互尽量用可交互文字/图标（`×` 关闭、加号、铅笔、垃圾桶）。按钮无边框、无底色；强调色/下划线表达选中与主要动作。
2. **少说明**：说明文字尽量删除；状态类文字（已保存/已删除/未连接/版本号）保留，但设成小号灰色。
3. **优先改现有元素**：能用「点击元素→变输入/变头像/展开」就不新增弹窗、右侧栏、说明卡。
4. **同一数据只定义一处**，多处展示从它派生（避免重复维护）。
5. **移动端**：图标按钮触控区约 40px；`+` 可大一些；移动端输入框、文本、图片不横向溢出。
6. 细节：站点字体正文衬线；**地图省/市名** `font-family: "Iowan Old Style", Georgia, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`（中西混排，解决小号中文衬线发虚）；地图省界/市界/首都省会用色与线宽见 §6；图例含热度 1/2/3+ 城、去过/计划/选中、首都·省会·首府。
7. 新增经验：先给站主 2–5 个候选，明确说“待审核”，用户批准后再写入 `docs/web-creation-experience.md`。当前该文件待审核栏为空，已确认 5 条。

## 6. 旅行地图（`/trips/`）专项

- **默认地图**，底部（页面底）两个纯文字词「地图」「时间线」切换；时间线是原卡片墙（正常滚动）；地图模式 `body` 锁 100dvh 不滚动，一屏（标题行/大字/统计行/说明卡/地图边框均已去掉），标题上方留白已减半。
- 地图画布占满页面宽度，SVG `preserveAspectRatio` 等比居中（宽矮窗口两侧会有留白，这是“不变形+一屏”的取舍；若要满宽需允许纵向滚动或裁切）。
- 缩放手势：滚轮/触控板（`deltaY * 0.003`，速度是早期两倍）、双指捏合、双击放大；拖动平移；`Esc` 或点空白回全国；省份 hover/点击可放大。底部纯文字切换词 `sticky` 在时间线态可用。
- 比例尺在左下，随缩放/平移/窗口变化换算（全国 500km、放大后 50km、手机 2000km 等）；右下 `南海诸岛` inset（九段线 non-scaling）。
- **界线规则**：
  - 省界（34 省，含海南/台湾闭环已修复；`b180–b192` 的拓扑经验）：深色 `#5e513f`，1px（non-scaling）。
  - 市界：只保留同省相邻市共享边（与省界/海岸/国界重合的市界全部舍弃），浅色 `#9a8970`，0.8px（non-scaling）；`city-bounds-all.json` 全国 370 个地级区划（含自治州/盟/地区/直辖市）懒加载。
  - 首都/省会/首府：北京（首都）+ 27 个省会/自治区首府（直辖市天津/上海/重庆不特殊），红棕 `#a9442e`；普通其他市界/省界另色；图例「首都·省会·首府」。
- **标签**：
  - 全国视图显示 34 省短名；`k≥2.2` 时隐藏省名、显示市名+城市轮廓；悬停/点击某城市时隐藏全部省名，只显示该城市名。
  - 市名/头像自动避让点、头像和彼此；视图裁切处隐藏；安阳/鹤壁、珠海/澳门这样极近的成对城市现在都可见（修复：标签碰撞不把其它标签的旧占位当障碍）。
- **城市交互**：悬停红点→红点变成圆形头像+显示城市名（无面板/无新元素）；点击→城市 gallery 页（标题+「N 张照片 · N 段行程」+ 照片按时间新→旧，每图下「YYYY-MM-DD + 可编辑标签（默认 test）」，点击标签就地改、点空白/失焦保存；底部行程列表仅在无照片城市保留「去过/计划」原始列表）。大图可点开灯箱。
- **已有数据**：18 个旅行城市（哈尔滨无照片）；多数有封面照片；广东城市组（广州/佛山/东莞/惠州/深圳/香港/中山）缩小时头像会缩小（14–20px）避免重叠。
- **已知设计取舍**：宽矮屏左右留白；`map-canvas` 里比例尺/inset 可能和标签重叠属边缘情况。

## 7. 家教（佛山）页

- 8 节课数据在 `src/data/tutoring/2026-12-12.json`，含目标/课堂/作业/提示词/课次。`src/pages/plan/foshan-tutoring.astro` 渲染。
- 题目动效：
  - `AuxFigure`：辅助线分步（p58-2、p58-4、p59-2、p59-3、p18-7、p18-10）；每一步高亮对应线段/角/直角记号，文字+「为什么」；`data-kind` 定义步骤；修复过 `reset` 后「为什么」显示默认提示的残留（已清空）。当前辅助线按钮为纯文字/步骤行。
  - `DynFigure`：动点滑块（p18-7、p18-10）；数值与提示独立一行避免布局抖动；按钮/播放/重来已改纯文字。
  - `TeachFigure` / 备课提示词 / 教学手记（localStorage）等仍在。
- `plan/foshan-tutoring/preview.astro` 是之前测试动效时保留的「交互测试页（未上线）」页面，里面有横幅；如后续要上线/删除，需向站主确认。
- 相关文件：`src/pages/plan/foshan-tutoring.astro`、`preview.astro`、`src/components/tutoring/*`、`src/data/tutoring-now.json`。

## 8. 性能方案（已实现 A+E；未做的备选）

- 已实现：
  - CSS 内联（`inlineStylesheets: "always"`，首页 0 个外部 stylesheet 请求）。
  - 城市边界 135KB JSON 仅 `k≥2.2` 懒加载（初始请求 0，放大后 1）。
  - 图片 `loading="lazy"`、`decoding="async"`（时间线封面/城市相册）。
  - 站内链接 hover/focus/touch 预取（最多 12 个、跳过媒体/JSON/XML、`save-data` 不预取）。
  - Service Worker `public/sw.js`（缓存 `sherling-site-v1`；导航 SWR、`/_astro/` 缓存优先、城市 JSON 缓存并后台刷新）+ 注册。**注意 SW/浏览器缓存会让线上更改需要刷新（或第二次访问）才生效。**
- 未实现的可选方案（用户尚未选）：分页（时间线/文章「加载更多」）、静态壳+JSON 渐进渲染、Cloudflare Pages/Netlify/自定义域名+CDN（若国内访问 GitHub Pages 的 TTFB/带宽是主因，这是最有效但需换/加托管与域名）。做前先测 TTFB（`curl -w` 看 DNS/连接/TLS/首字节，文本页仅 4–20KB gzip，5–6 秒多半是连接/首包而非体积）。

## 9. 发布/同步流程（务必照做）

**本地开发**
```bash
cd D:\\Users\\22856\\Documents\\deepseek-harness\\default-workspace\\sherling-site
npm run dev        # http://localhost:4321
npm run build      # 当前 29 页；可在 .tmp 下用 Edge headless 截图验证
```
- 验证脚本常放在 `.tmp/*.mjs`（Edge headless + CDP，截图进 `sherling-site/.shots/`）；截图/大输出不要反复全量读入上下文（省 token）。
- 改动前先读原文；修改后回读/构建/看控制台错误；`git status` 看改动。

**发布（github.com 直连常不稳，优先 API）**
1. 先看远端是否被手机改过：
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File deploy/gh.ps1 commit Sherling1024/Sherling1024.github.io
   ```
   用 `deploy/gh.ps1 api GET "/repos/.../compare/<base>...<remote>"` 看变更；手机常改 `plan-state/embedded-linux-7days.json`、`src/data/thoughts.json`、`trip-labels.json`、`now.json`。**先同步这些文件到本地**（内容 base64 取回写本地），否则整树覆盖会冲掉手机端修改。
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
- Service Worker 缓存名 `sherling-site-v1`；大改版后可提升该版本号；HTML 为 SWR，第一次访问可能看到旧版，刷新一次即可。
- 写文章/随想/笔记的输入保存：无 token 时只本地（localStorage）；有 token 才提交 GitHub；不要声称“无 token 也能同步”。
- 站内 token 别贴到聊天或写进仓库；`settings/` 里 `masked` 只显示尾 6 位。

## 11. 近期状态与待办

- 已完成并上线：v2.24.bug-fixed.2（全站按钮纯文字/图标、冗余说明删除、设置页说明改灰小字、地图字体中西混排、安阳/鹤壁&珠海/澳门标签修复、随想增删改、旅行地图一屏/比例尺/城市相册标签可编辑、A+E 性能优化）。更早版本见 `VERSIONS.md`。
- v2.26（本次发布）：计划页新增第三项「组会：星闪研究进度汇报（FWM 老师）」并链接到 `/plan/nearlink-weekly/`；周报以密文写入 `plan-state/nearlink-weekly.json`，复用全站 token 解密/保存，支持本机缓存、离线保留、冲突合并与换 token 后旧 token 迁移。全站统一未设置 token 的入口：顶部 toast「您还未设置Github Token哦，先去设置一下吧。1秒后自动弹至设置页」+ 1 秒后跳设置页并聚焦输入框，保存后返回刚才的目标页面；token 无效/过期同样跳设置页。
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
