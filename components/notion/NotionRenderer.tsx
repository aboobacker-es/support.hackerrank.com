import { NotionBlock } from "@/types/notion";
import { Heading } from "./blocks/Heading";
import { Paragraph } from "./blocks/Paragraph";
import { Callout } from "./blocks/Callout";
import { Code } from "./blocks/Code";
import { ListGroup } from "./blocks/Lists";
import { Table } from "./blocks/Table";
import { ImageBlock } from "./blocks/ImageBlock";
import { Toggle } from "./blocks/Toggle";
import { Quote } from "./blocks/Quote";

interface Props {
  blocks: NotionBlock[];
  depth?: number;
}

// Groups consecutive list items into a single list element
function groupListBlocks(
  blocks: NotionBlock[]
): (NotionBlock | { type: "list_group"; ordered: boolean; blocks: NotionBlock[] })[] {
  const result: (NotionBlock | { type: "list_group"; ordered: boolean; blocks: NotionBlock[] })[] = [];

  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];
    if (
      block.type === "bulleted_list_item" ||
      block.type === "numbered_list_item"
    ) {
      const ordered = block.type === "numbered_list_item";
      const group: NotionBlock[] = [];
      while (
        i < blocks.length &&
        blocks[i].type === (ordered ? "numbered_list_item" : "bulleted_list_item")
      ) {
        group.push(blocks[i]);
        i++;
      }
      result.push({ type: "list_group", ordered, blocks: group });
    } else {
      result.push(block);
      i++;
    }
  }
  return result;
}

export function NotionRenderer({ blocks, depth = 0 }: Props) {
  const grouped = groupListBlocks(blocks);

  return (
    <div>
      {grouped.map((item, idx) => {
        if ("blocks" in item) {
          return (
            <ListGroup
              key={`list-${idx}`}
              blocks={item.blocks}
              ordered={item.ordered}
              depth={depth}
            />
          );
        }

        const block = item as NotionBlock;

        switch (block.type) {
          case "heading_1":
          case "heading_2":
          case "heading_3":
            return <Heading key={block.id} block={block} />;

          case "paragraph":
            return <Paragraph key={block.id} block={block} />;

          case "callout":
            return <Callout key={block.id} block={block} />;

          case "code":
            return <Code key={block.id} block={block} />;

          case "table":
            return <Table key={block.id} block={block} />;

          case "image":
            return <ImageBlock key={block.id} block={block} />;

          case "toggle":
            return <Toggle key={block.id} block={block} />;

          case "quote":
            return <Quote key={block.id} block={block} />;

          case "divider":
            return <hr key={block.id} className="my-8 border-slate-200" />;

          case "to_do": {
            const { rich_text, checked } = block.to_do ?? {};
            return (
              <div key={block.id} className="flex items-start gap-2 mb-2 text-slate-700">
                <input
                  type="checkbox"
                  defaultChecked={checked}
                  disabled
                  className="mt-1 accent-blue-600"
                />
                <span className={checked ? "line-through text-slate-400" : ""}>
                  {(rich_text ?? []).map((t: { plain_text: string }) => t.plain_text).join("")}
                </span>
              </div>
            );
          }

          case "video": {
            const url =
              block.video?.type === "external"
                ? block.video?.external?.url
                : block.video?.file?.url;
            if (!url) return null;
            if (url.includes("youtube.com") || url.includes("youtu.be")) {
              const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
              return (
                <div key={block.id} className="my-6 aspect-video w-full rounded-lg overflow-hidden border border-slate-200">
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              );
            }
            return (
              <video key={block.id} src={url} controls className="my-6 w-full rounded-lg border border-slate-200" />
            );
          }

          case "column_list":
            return (
              <div key={block.id} className="grid grid-cols-2 gap-6 my-6">
                {(block.children ?? []).map((col) => (
                  <div key={col.id}>
                    <NotionRenderer blocks={col.children ?? []} />
                  </div>
                ))}
              </div>
            );

          case "child_page":
            return null;

          default:
            if (process.env.NODE_ENV === "development") {
              console.warn(`[NotionRenderer] Unsupported block type: ${block.type}`);
            }
            return null;
        }
      })}
    </div>
  );
}
