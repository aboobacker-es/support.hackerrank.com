import { getNotionClient } from "./client";
import { ArticleMetadata, SearchIndexItem } from "@/types/notion";
import { slugify } from "@/lib/utils";
import { getTeamspaceArticles } from "./teamspace";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";

function extractPlainText(richTextArray: { plain_text: string }[]): string {
  return richTextArray?.map((t) => t.plain_text).join("") ?? "";
}

function pageToMetadata(page: PageObjectResponse): ArticleMetadata | null {
  const props = page.properties;

  const title =
    props.Title?.type === "title"
      ? extractPlainText(props.Title.title)
      : "";

  if (!title) return null;

  const slug =
    props.Slug?.type === "rich_text"
      ? extractPlainText(props.Slug.rich_text) || slugify(title)
      : slugify(title);

  const category =
    props.Category?.type === "select"
      ? (props.Category.select?.name ?? "General")
      : "General";

  const order =
    props.Order?.type === "number" ? (props.Order.number ?? 999) : 999;

  const description =
    props.Description?.type === "rich_text"
      ? extractPlainText(props.Description.rich_text)
      : "";

  const seoTitle =
    props["SEO Title"]?.type === "rich_text"
      ? extractPlainText(props["SEO Title"].rich_text)
      : "";

  return {
    id: page.id,
    title,
    slug,
    category,
    categorySlug: slugify(category),
    subcategory: "",
    subcategorySlug: "",
    order,
    description,
    seoTitle,
    lastEditedTime: page.last_edited_time,
  };
}

export async function getPublishedArticles(): Promise<ArticleMetadata[]> {
  if (!process.env.NOTION_API_KEY) {
    throw new Error("NOTION_API_KEY environment variable is not set");
  }

  // Testing mode: read directly from Technical Documentation teamspace pages
  if (process.env.NOTION_CONTENT_SOURCE === "teamspace") {
    return getTeamspaceArticles();
  }

  const notion = getNotionClient();
  const dbId = process.env.NOTION_DATABASE_ID;
  if (!dbId) throw new Error("NOTION_DATABASE_ID environment variable is not set");

  const articles: ArticleMetadata[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.databases.query({
      database_id: dbId,
      filter: {
        property: "Status",
        select: { equals: "Published" },
      },
      sorts: [
        { property: "Category", direction: "ascending" },
        { property: "Order", direction: "ascending" },
      ],
      start_cursor: cursor,
      page_size: 100,
    });

    for (const page of response.results) {
      if (page.object !== "page") continue;
      const meta = pageToMetadata(page as PageObjectResponse);
      if (meta) articles.push(meta);
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return articles;
}

export async function getArticleBySlug(slug: string): Promise<ArticleMetadata | null> {
  // In teamspace mode, fetch the full list and find by slug
  if (process.env.NOTION_CONTENT_SOURCE === "teamspace") {
    const articles = await getTeamspaceArticles();
    return articles.find((a) => a.slug === slug) ?? null;
  }

  const notion = getNotionClient();
  const dbId = process.env.NOTION_DATABASE_ID;
  if (!dbId) throw new Error("NOTION_DATABASE_ID environment variable is not set");

  const response = await notion.databases.query({
    database_id: dbId,
    filter: {
      and: [
        { property: "Status", select: { equals: "Published" } },
        { property: "Slug", rich_text: { equals: slug } },
      ],
    },
    page_size: 1,
  });

  if (response.results.length === 0) return null;
  const page = response.results[0];
  if (page.object !== "page") return null;
  return pageToMetadata(page as PageObjectResponse);
}

export function buildSearchIndex(articles: ArticleMetadata[]): SearchIndexItem[] {
  return articles.map(({ title, slug, category, categorySlug, subcategory, subcategorySlug, description }) => ({
    title,
    slug,
    category,
    categorySlug,
    subcategory,
    subcategorySlug,
    description,
  }));
}

export function groupByCategory(
  articles: ArticleMetadata[]
): Record<string, ArticleMetadata[]> {
  return articles.reduce<Record<string, ArticleMetadata[]>>((acc, article) => {
    if (!acc[article.category]) acc[article.category] = [];
    acc[article.category].push(article);
    return acc;
  }, {});
}
