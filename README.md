# Sherling's website

线上地址：<https://sherling1024.github.io/>　仓库：<https://github.com/Sherling1024/Sherling1024.github.io>

Astro 静态站，当前用 A 风格（纸感 Editorial）。内容全部集中在 `src/data/content.ts`。

## 改内容

只改 `src/data/content.ts`：

- `site`：站名、签名、介绍、关于、联系方式（`contact`）、页脚
- `posts[]`：文章数组，`slug` 即网址 `/writings/<slug>/`，`body` 是 HTML 字符串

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

部署配置：`.github/workflows/deploy.yml`；Pages 源设为 GitHub Actions（不是分支）。
若某次构建失败，去仓库 Actions 页看日志。

## 结构

- `src/data/content.ts` — 站点信息 + 文章（改内容只改这里）
- `src/themes/Editorial.astro` — 在用的 A 风格；`Terminal.astro`、`Magazine.astro` 是 B/C 备用风格，未挂路由
- `src/pages/` — `index` 首页、`about` 关于、`writings/` 列表与详情
- `deploy/` — 发布辅助脚本（凭据读取、GitHub API 小工具）
- `_unpublished/` — 不属于本站的草稿页，不参与构建（已 gitignore）

## 注意

- 这是静态站：没有数据库、没有后台、没有评论。要评论得接第三方（Giscus 等）。
- 域名暂未绑定；要绑自己域名，加 `CNAME` 文件并在仓库 Pages 设置里填域名。
- 国内访问 GitHub Pages 时快时慢，属正常。
