# Sherling's website

线上地址：<https://sherling1024.github.io/>　仓库：<https://github.com/Sherling1024/Sherling1024.github.io>

Astro 静态站，当前用 A 风格（纸感 Editorial）。网站 v4 起大幅精简：只保留首页、计划、旅行、关于四个入口，不再有文章/写文章/清单页面。站点信息在 `src/data/content.ts`，旅行在 `src/data/trips.json`，计划 05 的优化记录在 `src/data/site-updates.json`；旅行日志的公开粗层在 `src/data/travel-log.json`、私密细层在 Cloudflare D1/R2；计划 01 的主题与资料分别在 `src/data/nearlink-study.json`、`src/data/nearlink-materials.json`；主题支持交互式作答、AI 批改与进度统计（作答存 Cloudflare D1）；计划 04（星闪研究周报）与计划 06（临时加班）仅限组内成员用访问码访问，数据存受保护的 D1/R2。
版本记录见 [VERSIONS.md](VERSIONS.md)（当前 v4.9.bug-fixed）。

## 栏目（v4）

- `/`：首页（继续浏览 + 现在 + 签名）。
- `/plan/`：计划总览（7 项；含网站优化与更新、临时加班、今天所做的工作、星闪学习等二级页）。
- `/trips/`：旅行地图、时间线与旅行日志（公开粗层 + 访问码保护的私密细层）。
- `/about/`：关于。
- `/settings/`：token 与数据管理，全站唯一入口。
- `/rss.xml`：保留空 feed 路由，页面不显示 RSS 入口。
- 已移除：`/writings/`（文章列表/详情）、`/write/`（写文章）、`/list/`（清单）；2026-12-17 两篇网站计划文章已迁移到计划 05 存档。

## 使用方式

需要写入 GitHub 的页面（随想、计划、旅行等）先在 <https://sherling1024.github.io/settings/> 粘贴 GitHub token（Fine-grained，只给这个仓库的 Contents 读写），之后保存在这台设备，全站共用。

## 本地预览

```bash
npm install        # 首次
npm run dev        # 开发，http://localhost:4321
npm run build      # 构建到 dist/
npm run preview    # 预览构建产物
```

Windows 下双击 `start.cmd`（构建+起服务）。构建若报 telemetry EPERM，加 `ASTRO_TELEMETRY_DISABLED=1`。

## 发布

双击 `publish.cmd`（提交 + 推送）。推送后 GitHub Actions 自动构建并部署，约 1 分钟生效。
也可以自己 `git add -A && git commit && git push`，凭据在 Windows 凭据管理器（`git:https://github.com`）。
`deploy/push.ps1` 在 github.com 连不上时会自动改用 `deploy/push-api.mjs`（GitHub REST API）发布。

部署配置：`.github/workflows/deploy.yml`；Pages 源设为 GitHub Actions（不是分支）。
若某次构建失败，去仓库 Actions 页看日志。

## 版本

```bash
git tag v1.1 && git push origin v1.1     # 发布一个版本
```

规则：新功能 → 二级号 +1（`v1.2`）；只修 bug → `v1.1.bug-fixed`（不增号）；一级号（`v2.0` / `v4`）由 Sherling 决定。

## 结构

- `src/data/` — 站点 JSON 数据（在浏览器里通过 GitHub token 修改的也在这里；计划 04/06 已迁至 Cloudflare D1，见 `docs/context.md`）。
- `src/data/content.ts` — 站点信息（`site`）。
- `src/lib/markdown.ts` — 零依赖 Markdown 渲染（笔记等页面仍使用）。
- `src/components/` — 组件（TokenGate、SiteAnalytics、ContactLinks、家教交互组件等）。
- `src/themes/Editorial.astro` — 在用的 A 风格；`Magazine.astro`、`Terminal.astro` 是旧备用风格，未挂路由。
- `src/pages/` — 页面（首页、计划、旅行、关于、设置等；不再有文章/写文章/清单）。
- `cloudflare-images/` — Cloudflare 图片站与 Functions（R2 原图上传、统计、代理等）。
- `docs/context.md` — 新对话交接文档；`docs/web-creation-experience.md` — 网站开发经验。
- `deploy/` — 发布辅助脚本（凭据读取、GitHub API 发布兜底）。

## 注意

- 主站是静态站；计划 04/06、旅行日志私密层、访问统计、学习作答与最近浏览使用 Cloudflare Pages Functions + D1/R2（无评论）。
- token 只存在你浏览器本地，不要贴到聊天或提交进仓库。
- 域名暂未绑定；要绑自己域名，加 `CNAME` 文件并在仓库 Pages 设置里填域名。
- 国内访问 GitHub Pages 时快时慢，属正常。
