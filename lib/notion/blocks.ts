import { unstable_cache } from "next/cache";
import { getNotionClient } from "./client";
import { NotionBlock } from "@/types/notion";

async function fetchBlockChildren(blockId: string): Promise<NotionBlock[]> {
  const notion = getNotionClient();
  const blocks: NotionBlock[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    blocks.push(...(response.results as any[]));
    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return blocks;
}

async function fetchBlocks(pageId: string): Promise<NotionBlock[]> {
  const blocks = await fetchBlockChildren(pageId);

  const blocksWithChildren = await Promise.all(
    blocks.map(async (block) => {
      if (block.has_children) {
        const children = await fetchBlocks(block.id);
        return { ...block, children };
      }
      return block;
    })
  );

  return blocksWithChildren;
}

// Cache article blocks per page ID for 1 hour (matches ISR revalidate window)
export const getBlocks = unstable_cache(
  (pageId: string) => fetchBlocks(pageId),
  ["notion-blocks"],
  { revalidate: 3600 }
);
