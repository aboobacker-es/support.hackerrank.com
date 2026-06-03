import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPublishedArticles } from "@/lib/notion/articles";
import { getSidebarArticles } from "@/lib/nav-config";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Platform Guides",
  description: "Library and Settings documentation for HackerRank platform administrators.",
};

export default async function PlatformPage() {
  let articles: import("@/types/notion").ArticleMetadata[] = [];
  try {
    articles = await getPublishedArticles();
  } catch {
    articles = [];
  }

  const platformArticles = getSidebarArticles(articles, { section: "platform" });
  const first = platformArticles[0];

  if (first) {
    redirect(`/docs/${first.categorySlug}/${first.slug}`);
  }

  // Fallback if no articles
  return (
    <div style={{ padding: "80px 40px", textAlign: "center", color: "#697386" }}>
      No platform guides available yet.
    </div>
  );
}
