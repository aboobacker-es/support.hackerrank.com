/**
 * Teamspace mode — traverses up to 4-level Notion page hierarchy:
 *
 *   Root (NOTION_TEAMSPACE_PAGE_ID)
 *     └─ Category pages  (e.g. "Screen")           → category
 *         └─ Subcategory pages (e.g. "Getting Started") → subcategory
 *             └─ Article pages                      → articles  (3-level)
 *                 └─ Sub-article pages              → articles  (4-level, when present)
 *
 * For 4-level detection: probes ONE page per subcategory to check if level-3
 * pages are containers (have child pages). Only confirmed container subcategories
 * get the extra fetch — keeps total API calls minimal.
 */

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getNotionClient } from "./client";
import { ArticleMetadata } from "@/types/notion";
import { slugify } from "@/lib/utils";

interface ChildPageBlock {
  id: string;
  type: "child_page";
  child_page: { title: string };
  has_children: boolean;
}

function stripEmoji(text: string): string {
  return text
    .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, "")
    .trim();
}

function createLimiter(max: number) {
  let active = 0;
  const queue: Array<() => void> = [];
  return function limit<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const run = () => {
        active++;
        fn()
          .then(resolve, reject)
          .finally(() => {
            active--;
            if (queue.length > 0) queue.shift()!();
          });
      };
      if (active < max) run();
      else queue.push(run);
    });
  };
}
const limit = createLimiter(2);

async function listChildPageBlocks(parentId: string): Promise<ChildPageBlock[]> {
  return limit(async () => {
    const notion = getNotionClient();
    const blocks: ChildPageBlock[] = [];
    let cursor: string | undefined;

    do {
      let retries = 0;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        try {
          const response = await notion.blocks.children.list({
            block_id: parentId,
            start_cursor: cursor,
            page_size: 100,
          });
          for (const block of response.results) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((block as any).type === "child_page") {
              blocks.push(block as unknown as ChildPageBlock);
            }
          }
          cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
          break;
        } catch (err: unknown) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ((err as any)?.code === "rate_limited" && retries < 3) {
            retries++;
            await new Promise(r => setTimeout(r, 500 * retries));
          } else {
            throw err;
          }
        }
      }
    } while (cursor);

    return blocks;
  });
}

async function processSubcategory(
  articlePages: ChildPageBlock[],
  categoryName: string,
  categorySlug: string,
  subcategoryName: string,
  subcategorySlug: string,
): Promise<ArticleMetadata[]> {
  const results: ArticleMetadata[] = [];

  // Probe: fetch one level-3 page's children to detect container structure.
  // Only pages with has_children could be containers.
  const probeTarget = articlePages.find(p => p.has_children);
  let probeResult: ChildPageBlock[] = [];
  if (probeTarget) {
    probeResult = await listChildPageBlocks(probeTarget.id);
  }
  const isContainerSubcategory = probeResult.length > 0;

  for (const artBlock of articlePages) {
    const title = stripEmoji(artBlock.child_page.title);
    if (!title) continue;

    if (isContainerSubcategory && artBlock.has_children) {
      // Reuse probe result for the already-fetched page, fetch the rest
      const subPages = artBlock.id === probeTarget!.id
        ? probeResult
        : await listChildPageBlocks(artBlock.id);

      for (const subArtBlock of subPages) {
        const subTitle = stripEmoji(subArtBlock.child_page.title);
        if (!subTitle) continue;
        results.push({
          id: subArtBlock.id,
          title: subTitle,
          slug: slugify(subTitle),
          category: categoryName,
          categorySlug,
          subcategory: subcategoryName,
          subcategorySlug,
          subsection: title,
          subsectionSlug: slugify(title),
          order: 0,
          description: "",
          seoTitle: "",
          lastEditedTime: "",
        });
      }
      // skip the container page itself
    } else {
      results.push({
        id: artBlock.id,
        title,
        slug: slugify(title),
        category: categoryName,
        categorySlug,
        subcategory: subcategoryName,
        subcategorySlug,
        order: 0,
        description: "",
        seoTitle: "",
        lastEditedTime: "",
      });
    }
  }

  return results;
}

async function fetchTeamspaceArticles(): Promise<ArticleMetadata[]> {
  const rootId = process.env.NOTION_TEAMSPACE_PAGE_ID;
  if (!rootId) throw new Error("NOTION_TEAMSPACE_PAGE_ID environment variable is not set");

  const productPages = await listChildPageBlocks(rootId);
  if (productPages.length === 0) return [];

  const allArticles: ArticleMetadata[] = [];
  let globalOrder = 0;

  for (const productBlock of productPages) {
    const categoryName = stripEmoji(productBlock.child_page.title);
    if (!categoryName) continue;
    const categorySlug = slugify(categoryName);

    const subSectionPages = await listChildPageBlocks(productBlock.id);
    if (subSectionPages.length === 0) continue;

    const subSectionResults = await Promise.all(
      subSectionPages.map(async (subBlock) => {
        const subcategoryName = stripEmoji(subBlock.child_page.title);
        if (!subcategoryName) return [];
        const subcategorySlug = slugify(subcategoryName);
        const articlePages = await listChildPageBlocks(subBlock.id);
        return processSubcategory(articlePages, categoryName, categorySlug, subcategoryName, subcategorySlug);
      })
    );

    for (const articles of subSectionResults) {
      for (const article of articles) {
        article.order = globalOrder++;
        allArticles.push(article);
      }
    }
  }

  return allArticles;
}

const cachedFetch = unstable_cache(fetchTeamspaceArticles, ["teamspace-articles"], {
  revalidate: 3600,
});

export const getTeamspaceArticles = cache(cachedFetch);
