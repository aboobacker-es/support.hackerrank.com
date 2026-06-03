import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPublishedArticles } from "@/lib/notion/articles";
import { getSidebarArticles } from "@/lib/nav-config";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Release Notes",
  description: "Latest product updates and release notes for HackerRank.",
};

export default async function ReleaseNotesPage() {
  let articles: import("@/types/notion").ArticleMetadata[] = [];
  try {
    articles = await getPublishedArticles();
  } catch {
    articles = [];
  }

  const releaseArticles = getSidebarArticles(articles, { section: "release-notes" });
  const first = releaseArticles[0];

  if (first) {
    redirect(`/docs/${first.categorySlug}/${first.slug}`);
  }

  return (
    <div style={{ padding: "80px 40px", textAlign: "center", color: "#697386" }}>
      No release notes available yet.
    </div>
  );
}
