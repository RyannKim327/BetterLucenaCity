// Lightweight Markdown renderer for announcements/ordinances content.
// Escapes HTML first, then converts a small, safe subset of Markdown.
export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInlineCore(s: string): string {
  let out = s;
  out = out.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/~~([^~]+?)~~/g, "<s>$1</s>");
  out = out.replace(/__([^_]+?)__/g, "<u>$1</u>");
  out = out.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "<em>$1</em>");
  out = out.replace(/(?<![\w])_([^_\n]+?)_(?![\w])/g, "<em>$1</em>");
  return out;
}

export function renderInline(text: string): string {
  let out = escapeHtml(text);
  const placeholders: string[] = [];
  const store = (html: string) => {
    const token = `§PH${placeholders.length}§`;
    placeholders.push(html);
    return token;
  };
  const restore = (s: string) =>
    placeholders.reduce(
      (acc, html, i) => acc.split(`§PH${i}§`).join(html),
      s,
    );

  out = out.replace(/`([^`]+?)`/g, (_m, inner: string) =>
    store(
      `<code class="rounded bg-surface px-1 py-0.5 text-[12px] font-mono">${inner}</code>`,
    ),
  );
  out = out.replace(
    /\[([^\]]+?)\]\((https?:\/\/[^\s)]+)\)/g,
    (_m, label: string, url: string) =>
      store(
        `<a href="${url}" target="_blank" rel="noreferrer" class="font-medium text-primary hover:underline">${renderInlineCore(label)}</a>`,
      ),
  );
  out = out.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, (_m, pre: string, url: string) => {
    const token = store(
      `<a href="${url}" target="_blank" rel="noreferrer" class="font-medium text-primary hover:underline">${url}</a>`,
    );
    return `${pre}${token}`;
  });
  out = renderInlineCore(out);
  return restore(out);
}

export function markdownToHtml(md: string): string {
  if (!md.trim()) return '<p class="italic text-muted">No content.</p>';
  const html: string[] = [];

  for (const block of md.split(/\n{2,}/)) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("```")) {
      const inner = trimmed.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "");
      html.push(
        `<pre class="overflow-auto rounded-xl bg-surface p-3 text-xs font-mono">${escapeHtml(inner)}</pre>`,
      );
      continue;
    }
    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const size =
        heading[1].length === 1
          ? "text-xl font-bold"
          : heading[1].length === 2
            ? "text-lg font-semibold"
            : "text-base font-semibold";
      html.push(
        `<h${heading[1].length} class="mt-3 ${size} text-foreground">${renderInline(heading[2])}</h${heading[1].length}>`,
      );
      continue;
    }
    if (/^>\s+/.test(trimmed)) {
      const lines = trimmed
        .split("\n")
        .map((l) => l.replace(/^>\s?/, ""))
        .join("<br/>");
      html.push(
        `<blockquote class="mt-2 border-l-4 border-primary/30 px-3 py-2 text-sm italic text-muted">${renderInline(lines)}</blockquote>`,
      );
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const items = trimmed
        .split("\n")
        .filter((l) => /^[-*]\s+/.test(l.trim()))
        .map((l) => `<li>${renderInline(l.replace(/^[-*]\s+/, ""))}</li>`)
        .join("");
      html.push(
        `<ul class="mt-2 list-disc space-y-1 pl-6 text-sm leading-6 text-muted">${items}</ul>`,
      );
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = trimmed
        .split("\n")
        .filter((l) => /^\d+\.\s+/.test(l.trim()))
        .map((l) => `<li>${renderInline(l.replace(/^\d+\.\s+/, ""))}</li>`)
        .join("");
      html.push(
        `<ol class="mt-2 list-decimal space-y-1 pl-6 text-sm leading-6 text-muted">${items}</ol>`,
      );
      continue;
    }
    if (/^(---+|\*\*\*+|___+)\s*$/.test(trimmed)) {
      html.push('<hr class="my-4 border-border" />');
      continue;
    }
    html.push(
      `<p class="mt-2 text-sm leading-7 text-muted">${renderInline(trimmed).replace(/\n/g, "<br/>")}</p>`,
    );
  }

  return html.join("\n");
}

export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\n+/g, " ")
    .trim();
}
