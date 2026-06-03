import { Sidebar } from "./Sidebar";
import { TableOfContents } from "./TableOfContents";
import { ArticleMetadata } from "@/types/notion";

interface Heading { id: string; text: string; level: number; }
interface Props {
  articles: ArticleMetadata[];
  children: React.ReactNode;
  headings?: Heading[];
}

export function DocsLayout({ articles, children, headings = [] }: Props) {
  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 57px)", paddingTop: "57px" }}>
      {/* Left sidebar — 260px, fixed */}
      <aside style={{
        display: "block",
        position: "fixed",
        top: "57px",
        bottom: 0,
        left: 0,
        width: "260px",
        overflowY: "auto",
        background: "#ffffff",
        borderRight: "1px solid var(--border)",
        padding: "20px 0 40px",
        zIndex: 20,
      }}>
        <Sidebar articles={articles} />
      </aside>

      {/* Main content */}
      <main style={{
        flex: 1,
        minWidth: 0,
        marginLeft: "260px",
        marginRight: headings.length > 0 ? "224px" : "0",
      }}>
        <div style={{ padding: "40px 72px 80px" }}>
          {children}
        </div>
      </main>

      {/* Right TOC — 224px, fixed */}
      {headings.length > 0 && (
        <aside style={{
          display: "block",
          position: "fixed",
          top: "57px",
          bottom: 0,
          right: 0,
          width: "224px",
          overflowY: "auto",
          padding: "24px 0",
          zIndex: 20,
        }}>
          <TableOfContents headings={headings} />
        </aside>
      )}
    </div>
  );
}
