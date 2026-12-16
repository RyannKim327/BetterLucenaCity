import { markdownToHtml } from "@/lib/markdown";

export default function Markdown({ content }: { content?: string | null }) {
  if (!content) return null;
  return (
    <div
      className="text-foreground"
      dangerouslySetInnerHTML={{ __html: markdownToHtml(content) }}
    />
  );
}
