import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";
import { NotionRenderer } from "../NotionRenderer";

interface Props { block: NotionBlock; }

const EMOJI_STYLES: Record<string, { borderLeft: string; bg: string; color: string }> = {
  "💡": { borderLeft: "#3b82f6", bg: "#eff6ff", color: "#1d4ed8" },
  "📝": { borderLeft: "#3b82f6", bg: "#eff6ff", color: "#1d4ed8" },
  "ℹ️": { borderLeft: "#3b82f6", bg: "#eff6ff", color: "#1d4ed8" },
  "🔔": { borderLeft: "#3b82f6", bg: "#eff6ff", color: "#1d4ed8" },
  "✅": { borderLeft: "#16a34a", bg: "#f0fdf4", color: "#15803d" },
  "⚠️": { borderLeft: "#f97316", bg: "#fff7ed", color: "#c2410c" },
  "🚨": { borderLeft: "#ef4444", bg: "#fef2f2", color: "#b91c1c" },
};

const COLOR_STYLES: Record<string, { borderLeft: string; bg: string; color: string }> = {
  blue_background:   { borderLeft: "#3b82f6", bg: "#eff6ff",  color: "#1d4ed8" },
  green_background:  { borderLeft: "#16a34a", bg: "#f0fdf4",  color: "#15803d" },
  yellow_background: { borderLeft: "#f97316", bg: "#fff7ed",  color: "#c2410c" },
  red_background:    { borderLeft: "#ef4444", bg: "#fef2f2",  color: "#b91c1c" },
  gray_background:   { borderLeft: "#94a3b8", bg: "var(--surface)", color: "var(--body)" },
};

const DEFAULT = { borderLeft: "#94a3b8", bg: "var(--surface)", color: "var(--body)" };

export function Callout({ block }: Props) {
  const { rich_text, icon, color } = block.callout ?? {};
  const emoji = icon?.type === "emoji" ? icon.emoji : "";
  const style =
    EMOJI_STYLES[emoji] ??
    (color ? COLOR_STYLES[color] : null) ??
    DEFAULT;

  return (
    <div style={{
      borderRadius: "6px",
      border: "1px solid",
      borderColor: style.bg,
      borderLeftWidth: "4px",
      borderLeftColor: style.borderLeft,
      background: style.bg,
      padding: "14px 18px",
      margin: "1.25rem 0",
    }}>
      <div style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--body)" }}>
        {(rich_text ?? []).length > 0 && <RichText richText={rich_text ?? []} />}
        {(block.children ?? []).length > 0 && (
          <NotionRenderer blocks={block.children ?? []} />
        )}
      </div>
    </div>
  );
}
