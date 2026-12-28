# Cloudflare 图片站（sherling-images）

主站继续使用 GitHub Pages；本目录是独立的 Cloudflare Pages 图片站，只负责把旅行原图从私有 R2 桶 `sherling-website` 通过 Pages Function 同源输出，供主站沉浸式预览和「下载原图」使用。

## 线上信息

- 地址：https://sherling-images.pages.dev
- R2 桶：`sherling-website`，对象键 `originals/<文件名>`
- 原图来源：`../public/trips/originals/`（文件名与 `src/data/trip-originals.json` 一致）
- 路由：`/img/<文件名>`（inline）；`/img/<文件名>?download=1`（attachment）；`POST /upload`（主站上传新照片的原图）
- Function 支持 GET/HEAD，文件名白名单校验，返回 Content-Length、ETag、Cache-Control（1 小时）
- `POST /upload`：`Authorization: Bearer <GitHub token>` + `X-File-Name: <安全文件名>`，token 需对主站仓库有 push 权限；文件 ≤50MB，写入 R2 `originals/<安全文件名>`，返回 `{ok,name,size}`。CORS 只允许 GitHub Pages 主站与本地/局域网预览来源。
- `GET/PUT /api/today`：计划 06「今天所做的工作」的 GitHub Contents API 代理回退。需 `Authorization: Bearer <GitHub token>`（主站仓库 push 权限），只读写 `src/data/today.json`；来源校验与 `/upload` 相同。主站直连 `api.github.com` 失败或超时（8 秒）时自动改用本接口。

## 访问统计（v3.20 起）

- D1 数据库 `sherling-analytics`（binding `ANALYTICS`，schema 见 `schema.sql`）。
- `POST /api/hit`：主站页面打开上报（`{ path, vid }`，text/plain JSON；自然日 Asia/Shanghai；不存原始 IP/UA；`/stats`、`/settings`、`/write` 不计入）。仅接受线上主站 Origin（`https://sherling1024.github.io`）；本地预览、局域网/Tailscale 与脚本测试不计入。`vid` 是主站浏览器 localStorage 的随机访客 ID，用于聚合成匿名访客档案；无 `vid` 时回退为当日哈希访客标识。
- `GET /api/visitors?limit=100`：需要 `Authorization: Bearer <GitHub token>`，返回最近访客匿名档案（地区、设备归类、访问次数、最近时间/页面）；`/api/visitors?vid=<id>` 返回单个访客档案与最近访问明细。
- 匿名画像存于 D1 表 `visitor_profiles` / `visitor_hits`（schema 见 `schema.sql`）；一直保留，不自动清理。
- `GET /api/stats?days=7`：需要 `Authorization: Bearer <GitHub token>`（主站仓库 push 权限），返回今日 PV/UV、每日明细、区间 PV 与热门页面。
- 首次部署 D1：`npx wrangler d1 execute sherling-analytics --remote --file=schema.sql`；设置哈希盐：`wrangler pages secret put HIT_SALT --project-name sherling-images`。
- 图片站部署会同时发布 Functions，改了 `/api/*` 后也需要 `npm run deploy`。

## 更新图片

在 `cloudflare-images` 目录：

```bash
npm install
npm run upload    # 把 src/data/trip-originals.json 里的全部唯一原图上传/覆盖到 R2
npm run deploy    # 部署 public/ 与 functions/ 到 sherling-images
```

也可直接运行 wrangler：`node node_modules/wrangler/bin/wrangler.js pages deploy public --project-name=sherling-images --branch=main --commit-dirty=true`。

需要登录过 Cloudflare（`wrangler login` / 已有凭据）。上传脚本会覆盖 R2 中同名对象；桶里其他对象（如站主手动存的照片）不受影响。脚本会跳过本地 `public/trips/originals/` 中不存在的条目：主站线上新上传的照片原图只存 R2，映射仍登记在 `trip-originals.json`。

## 主站接入

- `src/pages/trips.astro` 通过 `src/data/trip-originals.json` 的文件名生成图片站地址；
- 默认基址 `https://sherling-images.pages.dev`，可用环境变量 `PUBLIC_ORIGINAL_BASE` 覆盖（如本地测试或换项目）；
- 原图加载失败时自动回退到原有本地 WebP 封面；点击「下载原图」走 `?download=1`；
- 主站线上上传新照片时，`src/pages/trips.astro` 会先把原图 POST 到本项目的 `/upload`，再把 WebP 与 `trips.json` 写入 GitHub，并在 `trip-originals.json` 登记映射；本地/局域网测试上传仍只存本地缓存。WebP 缩略图与 `trips.json` 仍留在 GitHub Pages 站点。
