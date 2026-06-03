import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";

interface Props { block: NotionBlock; }

function makeId(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
}

export function Heading({ block }: Props) {
  const level = block.type === "heading_1" ? 1 : block.type === "heading_2" ? 2 : 3;
  const richText = block[block.type]?.rich_text ?? [];
  const plainText = richText.map((t: { plain_text: string }) => t.plain_text).join("");
  const id = makeId(plainText);

  if (level === 1) return (
    <h2 id={id} style={{ fontSize: "1.3125rem", fontWeight: 700, color: "var(--ink)", letterSpacing: "-0.02em", margin: "2.5rem 0 0.75rem", border: "none", scrollMarginTop: "5rem" }}>
      <RichText richText={richText} />
    </h2>
  );
  if (level === 2) return (
    <h3 id={id} style={{ fontSize: "1.0625rem", fontWeight: 600, color: "var(--ink)", letterSpacing: "-0.01em", margin: "2rem 0 0.5rem", scrollMarginTop: "5rem" }}>
      <RichText richText={richText} />
    </h3>
  );
  return (
    <h4 id={id} style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--ink)", margin: "1.5rem 0 0.4rem", scrollMarginTop: "5rem" }}>
      <RichText richText={richText} />
    </h4>
  );
}
