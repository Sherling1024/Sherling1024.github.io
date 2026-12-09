# Sherling's website

Astro 静态站，三套风格可选（A 纸感 / B 终端 / C 杂志）。
内容全部集中在 `src/data/content.ts`。

## 运行

```bash
npm install        # 首次
npm run dev        # 开发，http://localhost:4321
npm run build      # 构建到 dist/
npm run preview    # 预览构建产物
```

Windows 下直接双击 `start.cmd`（构建+起服务）或 `dev.cmd`（热更新）。
如果命令行里构建报 telemetry EPERM，加环境变量 `ASTRO_TELEMETRY_DISABLED=1`。

局域网访问：`--host` 已开，用 `ipconfig` 查 IPv4，手机访问 `http://<IP>:4321`；
打不开先放行防火墙 4321 端口。

## 结构

- `src/data/content.ts` — 站点信息 + 文章数组（改内容只改这里）
- `src/themes/{Editorial,Terminal,Magazine}.astro` — 三套风格
- `src/pages/` — 路由；`/style-b/`、`/style-c/` 是另两套风格，`/compare/` 是并排对比
- `dist/` — 构建产物，可直接托管到 GitHub Pages / Cloudflare Pages

## 待办

- 替换占位文案与邮箱，`astro.config.mjs` 的 `site` 换成真实域名
- 正文目前是 HTML 字符串；如需 Markdown 写作体验，可加 `@astrojs/mdx` 或内容集合
