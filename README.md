# Sherling's website

线上地址：<https://sherling1024.github.io/>　仓库：<https://github.com/Sherling1024/Sherling1024.github.io>

Astro 静态站，当前用 A 风格（纸感 Editorial）。文章在 `src/data/posts.json`，轨迹（旅行）在 `src/data/trips.json`，站点信息在 `src/data/content.ts`。
版本记录见 [VERSIONS.md](VERSIONS.md)（当前 v3.25.bug-fixed.1）。

## 在网站上写文章（推荐）

打开 <https://sherling1024.github.io/write/>，手机、电脑都能用：

1. 第一次先到 <https://sherling1024.github.io/settings/> 粘贴 GitHub token（Fine-grained，只给这个仓库的 Contents 读写），之后记在这台设备里，全站共用。
2. 填标题、日期、正文（Markdown），点「发布」。会提交到仓库，Actions 约 1 分钟后重建，文章就出现在 `/writings/`。
3. 同一页可以编辑、删除已有文章；正文会自动存草稿，手机上误关页面不丢。

原理：浏览器用 GitHub Contents API 改写 `src/data/posts.json`，不需要服务器，也不需要电脑开机。

## 栏目（v2.0）

- `/` `/about/` `/writings/`：首页、关于、文章。
- `/plan/embedded-linux-7days/`：嵌入式 Linux 七天计划（勾选与便签可跨设备同步）。
- `/trips/`：轨迹，时间轴卡片；改 `src/data/trips.json` 即可，状态 `plan` / `booked` / `visited`。
- `/settings/`：token 与数据管理，全站唯一入口。
- `/write/`：站内写文章。

## 改站点信息

改 `src/data/content.ts`：

- `site`：站名、签名、介绍、关于、联系方式（`contact`）、页脚
- 文章不放这里了，改 `src/data/posts.json`；字段 `slug` 即网址 `/writings/<slug>/`，`format` 为 `markdown`（默认，浏览器写的）或 `html`（旧文章）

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

规则：新功能 → 二级号 +1（`v1.2`）；只修 bug → `v1.1.bug-fixed`（不增号）；一级号（`v2.0`）由 Sherling 决定。

## 结构

- `src/data/posts.json` — 文章数据（站内编辑器和本地都能改）
- `src/data/content.ts` — 站点信息 + 读取/渲染 `posts.json`
- `src/lib/markdown.ts` — 零依赖 Markdown 渲染（支持标题、列表、引用、代码块、粗体、链接）
- `src/pages/write.astro` — 站内写文章页面（token 只存浏览器本地）
- `src/themes/Editorial.astro` — 在用的 A 风格；`Terminal.astro`、`Magazine.astro` 是 B/C 备用风格，未挂路由
- `src/pages/` — `index` 首页、`about` 关于、`writings/` 列表与详情、`plan/embedded-linux-7days` 独立长文页
- `deploy/` — 发布辅助脚本（凭据读取、GitHub API 发布兜底）

## 注意

- 这是静态站：没有数据库、没有后台、没有评论。要评论得接第三方（Giscus 等）。
- `/write/` 页面是公开的，但没有 token 谁也不能写；token 只存在你浏览器本地，不要贴到聊天或提交进仓库。
- 域名暂未绑定；要绑自己域名，加 `CNAME` 文件并在仓库 Pages 设置里填域名。
- 国内访问 GitHub Pages 时快时慢，属正常。
