import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";
import { NotionRenderer } from "../NotionRenderer";

const ORDERED_STYLE = ["decimal", "lower-alpha", "lower-roman"] as const;

interface ItemProps {
  block: NotionBlock;
  ordered?: boolean;
  depth: number;
}

function ListItem({ block, ordered, depth }: ItemProps) {
  const key = ordered ? "numbered_list_item" : "bulleted_list_item";
  const richText = block[key]?.rich_text ?? [];

  return (
    <li style={{ marginBottom: "4px", lineHeight: 1.7 }}>
      <RichText richText={richText} />
      {block.children && block.children.length > 0 && (
        <div style={{ marginTop: "4px" }}>
          <NotionRenderer blocks={block.children} depth={depth + 1} />
        </div>
      )}
    </li>
  );
}

interface GroupProps {
  blocks: NotionBlock[];
  ordered: boolean;
  depth?: number;
}

export function ListGroup({ blocks, ordered, depth = 0 }: GroupProps) {
  if (ordered) {
    const styleType = ORDERED_STYLE[Math.min(depth, ORDERED_STYLE.length - 1)];
    return (
      <ol style={{ listStyleType: styleType, paddingLeft: "1.5rem", marginBottom: "1rem" }}>
        {blocks.map((b) => <ListItem key={b.id} block={b} ordered depth={depth} />)}
      </ol>
    );
  }
  return (
    <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem", marginBottom: "1rem" }}>
      {blocks.map((b) => <ListItem key={b.id} block={b} depth={depth} />)}
    </ul>
  );
}
