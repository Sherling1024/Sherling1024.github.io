---
title: "CloudFlare Pages 迁移计划"
date: 2026-12-16
tags: "工程"
excerpt: "将GP迁移至CP"
---

主站：继续用 GitHub Pages，保持现有访问地址。
· 备选镜像：在 Cloudflare Pages 里连接同一个 GitHub 仓库，自动构建一份镜像。
· 图片路径：统一用相对路径，或把图片 base URL 做成可配置项，方便以后切换。


突然间想到了一个可能可以实行的想法，就是我们仍然把我们的Github pages作为我们的主站，然后嗯需要用到图片的时候，在主站里放一个链接指向Cloudflare pages这样的话，我们的cloudflare pages就是专门存放我们有关图片的地方。所以架构就变成了两个站。主站呢就放一些文字性的，不需要太大带宽的内容，然后呢cloudflare站点就放一些高清图片。的内容。所以在发给deepseek harness这些要求的时候，先让他评估一下想法的可行性，如果想法可行，再给出几个现实的方案，然后供我选择再执行。
