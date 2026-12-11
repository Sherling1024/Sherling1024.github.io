import data from "./posts.json";
import nowData from "./now.json";
import { renderMarkdown } from "../lib/markdown";

export type PostFormat = "html" | "markdown";

export type RawPost = {
  slug: string;
  title: string;
  date: string;
  tags?: string[];
  excerpt?: string;
  format?: PostFormat;
  body: string;
};

export type Post = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  format: PostFormat;
  body: string; // 渲染后的 HTML
};

// posts.json 由站内编辑器 /write/ 直接改写（GitHub Contents API），
// 它是唯一的内容源；这里只做校验 + 渲染。
function normalize(raw: RawPost): Post {
  const format: PostFormat = raw.format === "markdown" ? "markdown" : "html";
  const tags = Array.isArray(raw.tags) ? raw.tags.filter(Boolean) : [];
  return {
    slug: String(raw.slug || "").trim(),
    title: String(raw.title || "无标题").trim(),
    date: String(raw.date || "").slice(0, 10),
    tags,
    excerpt: String(raw.excerpt || "").trim(),
    format,
    body: format === "markdown" ? renderMarkdown(raw.body) : String(raw.body || ""),
  };
}

export const posts: Post[] = (data.posts as RawPost[])
  .filter((p) => p && p.slug)
  .map(normalize);

export const site = {
  name: "Sherling's website",
  shortName: "Sherling",
  tagline: "一个放东西的地方。",
  intro:
    "放点自己想放的内容。",
  about: [
    "你好，我是 Sherling。这个站点用来存放我自己的文字和记录。",
    "内容大概会围绕：日常随笔、技术与工具、读书与备忘。",
  ],
  contact: "QQ 2285649616",
  footer: "© 2026 Sherling · 用 Astro 搭的静态站",
};

export const nav = [
  { href: "/", label: "首页" },
  { href: "/about/", label: "关于" },
  { href: "/writings/", label: "文章" },
  { href: "/write/", label: "写" },
];

export type NowItem = { label: string; text: string };
export const now = {
  updated: String(nowData.updated || ""),
  items: (Array.isArray(nowData.items) ? nowData.items : []).filter((i) => i && i.label && i.text),
};
