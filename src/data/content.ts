export type Post = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  body: string; // 简单 HTML，一行一段
};

export const site = {
  name: "Sherling's website",
  shortName: "Sherling",
  tagline: "一个放东西的地方。",
  intro:
    "这里放我想放的东西：随手写的字、折腾过的工具、偶尔的胡思乱想。没有主题，只有兴趣。",
  about: [
    "你好，我是 Sherling。这个站点用来存放我自己的文字和记录。",
    "内容大概会围绕：日常随笔、技术与工具、读书与备忘。写得慢，但会一直写。",
    "想联系我，加 QQ 就好：2285649616。",
  ],
  contact: "QQ 2285649616",
  footer: "© 2026 Sherling · 用 Astro 搭的静态站",
};

export const posts: Post[] = [
  {
    slug: "hello-world",
    title: "开始写点东西",
    date: "2026-12-09",
    tags: ["日常"],
    excerpt:
      "一直想有个自己的地方，不用被任何平台的排版和算法管着。今天它终于在这里了。",
    body: `
      <p>一直想有个自己的地方，不用被任何平台的排版和算法管着。今天它终于在这里了。</p>
      <p>第一篇不写什么正经内容，只当是个开始。以后可能会写读书笔记、折腾软件的过程，或者一些没什么用的想法。</p>
      <p>站点是静态的，纯 HTML 和 CSS，不依赖数据库。这意味着它很轻，也不容易坏。</p>
    `,
  },
  {
    slug: "daily-tools",
    title: "我常用的几件东西",
    date: "2026-11-20",
    tags: ["工具", "效率"],
    excerpt: "一些每天都在用、谈不上惊艳但离开就难受的小工具。",
    body: `
      <p>一些每天都在用、谈不上惊艳但离开就难受的小工具。</p>
      <p>编辑器用 VS Code，配合几段自己写的小脚本；笔记用纯 Markdown 文件，扔进一个文件夹就算完事；剪贴板历史是少见的、用完就回不去的效率功能。</p>
      <p>经验是：工具越少越好，花在挑选工具上的时间，最好少于花在做事上的时间。</p>
    `,
  },
  {
    slug: "reading-notes",
    title: "读《置身事内》的几点笔记",
    date: "2026-10-02",
    tags: ["读书"],
    excerpt: "把书里最打动我的三个观点记下来，免得过几个月就忘了。",
    body: `
      <p>把书里最打动我的三个观点记下来，免得过几个月就忘了。</p>
      <p>一是很多看似宏观的现象，其实要落到具体的激励结构去看；二是政策的效果往往取决于执行末端的细节，而不是文件本身；三是理解一个系统，比评价它更重要。</p>
      <p>书本身写得克制，推荐给对经济话题好奇、又不想读得太累的人。</p>
    `,
  },
];

export const nav = [
  { href: "/", label: "首页" },
  { href: "/about", label: "关于" },
  { href: "/writings", label: "文章" },
];
