import type { APIRoute } from "astro";
import { posts, site } from "../data/content";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const prerender = true;

export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = (astroSite ?? new URL("https://sherling1024.github.io")).href.replace(/\/$/, "");
  const sorted = [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
  const items = sorted
    .map((p) => {
      const link = `${origin}/writings/${p.slug}/`;
      const desc = (p.excerpt || p.body.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim().slice(0, 200);
      const pub = new Date(`${p.date}T08:00:00+08:00`).toUTCString();
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pub}</pubDate>
      <description>${esc(desc)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)}</title>
    <link>${origin}/</link>
    <description>${esc(site.intro)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
