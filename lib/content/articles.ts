import { ArticleMetadata, SearchIndexItem } from "@/types/notion";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const rawIndex = require("@/content/articles.json") as Record<string, unknown>[];

export async function getPublishedArticles(): Promise<ArticleMetadata[]> {
  return rawIndex.map((a) => {
    const base = a as Partial<ArticleMetadata>;
    return {
      subcategory: "",
      subcategorySlug: "",
      ...base,
    } as ArticleMetadata;
  });
}

export async function getArticleBySlug(slug: string): Promise<ArticleMetadata | null> {
  const articles = await getPublishedArticles();
  return articles.find((a) => a.slug === slug) ?? null;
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
