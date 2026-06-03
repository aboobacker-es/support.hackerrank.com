import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPublishedArticles, groupByCategory } from "@/lib/notion/articles";
import { RELEASE_NOTES_SUBCATEGORY } from "@/lib/nav-config";
import type { ArticleMetadata } from "@/types/notion";

export const revalidate = 3600;

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles();
    const categories = groupByCategory(articles);
    return Object.values(categories).map((catArticles) => ({
      category: catArticles[0].categorySlug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  try {
    const articles = await getPublishedArticles();
    const match = articles.find((a) => a.categorySlug === category);
    return { title: match?.category ?? "Category" };
  } catch {
    return { title: "Category" };
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;

  let articles: ArticleMetadata[] = [];
  try {
    articles = await getPublishedArticles();
  } catch {
    notFound();
  }

  const allCatArticles = articles.filter((a) => a.categorySlug === category);
  if (allCatArticles.length === 0) notFound();

  // For general-help, skip release notes articles (they have /docs/release-notes)
  const catArticles = category === "general-help"
    ? allCatArticles.filter(a => a.subcategorySlug !== RELEASE_NOTES_SUBCATEGORY)
    : allCatArticles;

  const first = catArticles[0];
  if (!first) notFound();

  // Redirect straight to the first article — no listing page
  redirect(`/docs/${first.categorySlug}/${first.slug}`);
}
