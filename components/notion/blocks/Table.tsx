import { NotionBlock, RichTextItem } from "@/types/notion";
import { RichText } from "./RichText";

interface Props { block: NotionBlock; }

export function Table({ block }: Props) {
  const rows: NotionBlock[] = block.children ?? [];
  if (rows.length === 0) return null;

  const hasColumnHeader = block.table?.has_column_header ?? true;
  const headerRow = hasColumnHeader ? rows[0] : null;
  const dataRows = hasColumnHeader ? rows.slice(1) : rows;

  return (
    <div style={{ margin: "1.5rem 0", overflowX: "auto", borderRadius: "6px", border: "1px solid var(--border)" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
        {headerRow && (
          <thead>
            <tr>
              {(headerRow.table_row?.cells ?? []).map((cell: RichTextItem[], ci: number) => (
                <th key={ci} style={{
                  background: "var(--surface)",
                  fontWeight: 600,
                  fontSize: "0.6875rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  color: "var(--muted)",
                  borderBottom: "1px solid var(--border)",
                  padding: "10px 14px",
                  textAlign: "left",
                  whiteSpace: "nowrap",
                }}>
                  <RichText richText={cell} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {dataRows.map((row, ri) => (
            <tr key={row.id}>
              {(row.table_row?.cells ?? []).map((cell: RichTextItem[], ci: number) => (
                <td key={ci} style={{
                  padding: "10px 14px",
                  borderBottom: ri < dataRows.length - 1 ? "1px solid var(--border)" : "none",
                  color: "var(--body)",
                  verticalAlign: "top",
                  lineHeight: 1.6,
                }}>
                  <RichText richText={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
