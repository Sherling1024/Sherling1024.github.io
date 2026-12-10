import nowData from "./now.json";
import { renderMarkdown } from "../lib/markdown";

// 每篇文章一个 Markdown 文件：src/content/posts/<slug>.md
// 站点编辑器 /write/ 只改/建单个文件，任何一次发布都不会顺带覆盖别的文章。
const files = import.meta.glob("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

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

function unquote(v: string): string {
  const s = v.trim();
  if (s.startsWith('"') && s.endsWith('"')) {
    try { return JSON.parse(s); } catch { return s.slice(1, -1); }
  }
  return s;
}

// 极简 frontmatter：--- 包住的 key: value，tags 支持逗号或 [a, b]
function splitFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return { meta: {}, body: text };
  const end = text.indexOf("\n---", 4);
  if (end < 0) return { meta: {}, body: text };
  const head = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^\n/, "");
  const meta: Record<string, string> = {};
  for (const line of head.split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { meta, body };
}

function parseTags(v: string | undefined): string[] {
  if (!v) return [];
  const s = v.trim().replace(/^\[|\]$/g, "");
  return s.split(/[,，]/).map((x) => unquote(x)).filter(Boolean);
}

function normalize(slug: string, raw: string): Post {
  const { meta, body } = splitFrontmatter(raw);
  const date = unquote(meta.date || "").slice(0, 10);
  return {
    slug,
    title: unquote(meta.title || "无标题"),
    date,
    tags: parseTags(meta.tags),
    excerpt: unquote(meta.excerpt || ""),
    format: "markdown",
    body: renderMarkdown(body.trim()),
  };
}

export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => {
    const slug = path.split("/").pop()!.replace(/\.md$/, "");
    return normalize(slug, raw);
  })
  .filter((p) => p.slug && p.date)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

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
