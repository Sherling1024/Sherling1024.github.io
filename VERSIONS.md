# 版本记录

用 git tag 管理，tag 名就是版本号；每次发布同时打 tag 推到 GitHub。
`v1.0` 表示「上一轮对话闭环」的站点状态。

## 版本号规则（由 Sherling 定）

| 情况 | 版本号 | tag 示例 |
| --- | --- | --- |
| 新功能 / 新要求（每次对话闭环） | 二级号 +1 | `v1.1` → `v1.2` → `v1.3` |
| 只是修 bug | 在当前二级号后加 `.bug-fixed`（不增号） | `v1.1.bug-fixed` |
| 一级号（v2.0…） | 只由 Sherling 本人决定 | `v2.0` |

要点：新功能一定进二级号；bug 修复不占二级号，用 `.bug-fixed` 后缀区分；一级号不自动升。

## 历史

### v2.1 — 2026-12-10 · 轨迹页改成「时间—红点—城市」竖排时间轴

- 新需求：轨迹排版重做并通过审核稿（2026 大连/成都线 + 2025 国庆做样例）。
- 每行三段：时间（右对齐灰字）— 红点 — 城市；年份倒序、年内倒序；计划中用空心红点。
- 数据源改为 src/data/trips.json：{date, when, city, status}，一段一行，只写城市；2024–2027 共 28 段。
- 规则：跨城拆成多段，不再用「城市 · 景点」长标题。

### v2.0.bug-fixed.2 — 2026-12-10 · 去掉页脚重复的「写点什么」

- 修：站头导航已有「写」，页脚再放「写点什么」是重复入口——页脚只留「设置」。

### v2.0.bug-fixed.1 — 2026-12-10 · 找回被覆盖的文章 + 版本号与 tag 对齐

- 修：19:00 通过 `/write/` 发布的《用 VSCode 把本地改动发到 GitHub Pages》被 19:07 的本地提交覆盖（本地 `posts.json` 是发布前的旧副本）。已按原样恢复。
- 站点版本改为单一来源 `src/data/version.json`（值 = 线上 tag，当前 `2.0.bug-fixed.1`），设置页读取它；`package.json` 只作构建用，不再当版本号。
- 规则确认：修 bug → `v2.0.bug-fixed.N` 递增；有新功能才升 `v2.1`；版本号由用户定。

### v2.0.bug-fixed — 2026-12-10 · 导航统一 + 版本号可见

- 修：计划页、写文章页的手写站头缺「轨迹」，各页导航顺序统一为 首页 / 计划 / 轨迹 / 文章 / 关于 / 写。
- 修：写文章页连接成功后整块隐藏「1. 连接 GitHub」，站头不再显示「已连接 @…」；只有未连接时才提示去设置。
- 新增：设置页显示当前站点版本（读 `package.json`）。
- `package.json` 版本号补到 2.0.1。

### v2.0 — 2026-12-10 · 设置页 + 轨迹栏目

- 新增 `/settings/`：全站唯一的 token 入口，管理 GitHub 连接（显示 / 复制 / 清除 / 保存并验证）与本机数据。
- `/write/` 与计划页不再各自放 token 输入框：写文章页提示「去设置」，计划页同步条收成一行「已同步 · 连接 / 设置」。
- 新增 `/trips/` 轨迹栏目：时间轴卡片，状态分「计划中 / 已定 / 去过」，内容源 `src/data/trips.json`（Markdown 正文）。
- 导航加「轨迹」；页脚加「设置」。`Editorial.astro` 新增 `kind="custom"` 供新栏目复用外壳。
- 本地对比预览 `轨迹栏目-方案234预览.html`（工作区根目录，不进仓库），比较地图 / 相册 / 清单三种形态。

### v1.5 — 2026-12-10 · 同步框可直接显示 / 复制 token

- 同步条加「👁」与「复制」两个按钮：这是为了方便把 token 从电脑带到手机（之前只有密码框，看不到内容）。
- 「复制」失败时自动切明文并选中，提示 Ctrl+C。

### v1.4 — 2026-12-10 · 计划页进度与便签跨设备同步

- 计划页「总览」下新增同步条：一个 PAT 输入框 + 「立即同步」按钮 + 状态文字；手机和电脑登录同一 GitHub 账号、各粘贴一次 token 即可共享勾选与便签。
- 同步落地在公开仓库的 `plan-state/embedded-linux-7days.json`（GitHub Contents API 读写）：勾选走并集、便签按时间戳取新；本机 localStorage 仍作离线缓存。
- 防抖 2.5s 自动推送，遇 409/422 自动重读 sha 重试；`.github/workflows/deploy.yml` 加 `paths-ignore: plan-state/**`，同步提交不会触发站点重建。
- 注意：该 JSON 在公开仓库，任何人都能读到便签内容；不填 token 则完全只存本机。

### v1.3 — 2026-12-10 · 计划页收尾清理提醒

- 计划页最后新增「学完之后：收尾清理」区块：三个删备份前自检勾（与自检同一套 localStorage，但不计入进度条）+ 一段可直接复制的 PowerShell 命令（确认大小 → 删除 → 看空间回来）。
- Day 1 第 1 条补一句：沿用已有发行版（如 26.04）时把命令里的 `Ubuntu-22.04` 换成 `wsl -l -v` 显示的名字——真实踩坑：照抄发行版名会报 `ERROR_PATH_NOT_FOUND`。

### v1.2 — 2026-12-10 · 计划页「踩坑便签」

- 七个 Day 卡片的「任务」与「做完自检」之间各加一个「踩坑笔记」输入框，像便签一样随手写。
- 实时自动保存：输入后防抖 400ms 写入浏览器 `localStorage`（键 `sherling-plan-notes-embedded-linux-7d`），状态行显示「已保存 HH:MM:SS」；失焦与关页面前各补存一次。
- **只存本机浏览器，不上传 GitHub**：换设备、换浏览器、清站点数据都看不到；要跨设备需后续接 GitHub 同步。
- 与已有的复选框进度共用同一套 `localStorage` 写法，互不影响。

### v1.1.bug-fixed — 2026-12-10 · `/write/` 没站点导航

- 现象：进 `/write/` 后站头只剩站名和「未连接」，导航（首页/计划/文章/关于/写）消失。
- 原因：v1.1 新建 `/write/` 时另写了一套独立 HTML 外壳，没复用 `Editorial.astro` 的 `.site-head`。
- 修复：`src/pages/write.astro` 的 `.head` 补回同样 5 个导航项 + 配套样式（`.brand` / `nav` / `nav a:hover`，`flex-wrap` 供手机换行）。
- 顺带修：`deploy/push-api.mjs` 读文件清单时没处理 Windows 的 `\r`，导致路径带上回车报 `ENOENT`。

### v1.1 — 2026-12-09 · 站内写文章

- 新增 `/write/`：手机、电脑浏览器里直接写 Markdown 文章、发布、编辑、删除。
- 发布原理：浏览器用 GitHub Contents API 改写 `src/data/posts.json`，push 后 Actions 自动重建（约 1 分钟）。
- 文章数据从 `src/data/content.ts` 抽到 `src/data/posts.json`（唯一内容源），新增零依赖 Markdown 渲染 `src/lib/markdown.ts`。
- 旧的三篇文章保留原 HTML 格式（`format: "html"`），新文章默认 `format: "markdown"`，互不影响。
- 顺手修掉页脚指向已下线 `style-b` / `style-c` 的死链。
- 发布兜底：`deploy/push-api.mjs`（GitHub 被墙时走 API 发布，`deploy/push.ps1` 自动降级）。

### v1.0 — 2026-12-09 · 站点上线

- Astro 静态站 + GitHub Pages + Actions 自动部署。
- 风格 A（纸感衬线），首页 / 关于 / 文章列表 / 文章详情 / 嵌入式 Linux 七天计划页。
- 联系方式换成 QQ 2285649616。
- 发布脚本 `publish.cmd` / `deploy/push.ps1`。
