// 极简 Markdown 渲染（零依赖，够博客用）。
// 支持：标题 #~####、段落、无序/有序列表、引用、代码块、行内代码、
// 粗体、斜体、链接、分隔线、代码卡（行号/深色/复制/下载/预期输出）、[[词条]]。原始 HTML 一律转义。
import glossary from "../data/glossary.json";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text: string): string {
  let out = escapeHtml(text);
  const codeSpans: string[] = [];
  out = out.replace(/`([^`]+)`/g, (_m, code) => {
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });
  out = out.replace(/\[\[([\w-]+)\]\]/g, (_m, term) => {
    const g = (glossary as Record<string, { title: string }>)[term];
    return g ? `<a class="gloss" href="/glossary/${term}/">${term}</a>` : _m;
  });
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, alt, src) => `<img src="${src}" alt="${alt}" />`);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, href) => {
    const safe = /^(https?:|mailto:|\/|#)/.test(href) ? href : "#";
    return `<a href="${safe}">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i) => codeSpans[Number(i)]);
  return out;
}

export function renderMarkdown(src: string): string {
  const lines = String(src ?? "").replace(/\r\n?/g, "\n").split("\n");
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    // 代码块
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1];
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++; // 跳过结束 fence
      if (lang === "output") {
        html.push(
          `<details class="code-out"><summary>预期输出</summary><pre>${escapeHtml(buf.join("\n"))}</pre></details>`,
        );
      } else {
        const raw = buf.join("\n");
        const codeHtml = raw.split("\n").map((l) => `<span class="cl">${escapeHtml(l)}</span>`).join("\n");
        html.push(
          `<div class="code-card" data-lang="${lang || "text"}">` +
            `<div class="code-head"><span class="code-lang">${lang || "text"}</span>` +
            `<span class="code-acts">` +
            `<button type="button" data-code-ln aria-pressed="false">行号</button>` +
            `<button type="button" data-code-dark aria-pressed="false">深色</button>` +
            `<button type="button" data-code-copy>复制</button>` +
            `<button type="button" data-code-dl>下载</button>` +
            `</span></div>` +
            `<pre class="code-pre"><code${lang ? ` class="language-${lang}"` : ""}>${codeHtml}</code></pre>` +
            `</div>`,
        );
      }
      continue;
    }

    // 分隔线
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { html.push("<hr />"); i++; continue; }

    // 标题
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // 引用
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, "")); i++; }
      html.push(`<blockquote>${renderMarkdown(buf.join("\n"))}</blockquote>`);
      continue;
    }

    // 无序列表
    if (/^[-*+]\s+/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) { buf.push(lines[i].replace(/^[-*+]\s+/, "")); i++; }
      html.push(`<ul>${buf.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }

    // 有序列表
    if (/^\d+[.)]\s+/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) { buf.push(lines[i].replace(/^\d+[.)]\s+/, "")); i++; }
      html.push(`<ol>${buf.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`);
      continue;
    }

    // 段落（连续非空行）
    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|```|>|\s*[-*+]\s+|\s*\d+[.)]\s+|-{3,}\s*$)/.test(lines[i])
    ) { buf.push(lines[i]); i++; }
    html.push(`<p>${inline(buf.join("\n")).replace(/\n/g, "<br />")}</p>`);
  }

  return html.join("\n");
}
