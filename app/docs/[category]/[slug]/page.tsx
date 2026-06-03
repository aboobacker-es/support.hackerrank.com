import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticles, getArticleBySlug } from "@/lib/notion/articles";
import { getBlocks } from "@/lib/notion/blocks";
import { NotionRenderer } from "@/components/notion/NotionRenderer";
import { DocsLayout } from "@/components/layout/DocsLayout";
import { getSidebarArticles, PLATFORM_CATEGORIES, RELEASE_NOTES_SUBCATEGORY } from "@/lib/nav-config";
import { formatDate } from "@/lib/utils";
import type { NotionBlock } from "@/types/notion";

export const revalidate = 3600;

interface Props {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles();
    return articles.map((a) => ({ category: a.categorySlug, slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const article = await getArticleBySlug(slug);
    if (!article) return { title: "Not Found" };
    return {
      title: article.seoTitle || article.title,
      description: article.description,
    };
  } catch {
    return { title: "Not Found" };
  }
}

function extractHeadingsFromBlocks(blocks: NotionBlock[]) {
  const headings: { id: string; text: string; level: number }[] = [];
  for (const block of blocks) {
    if (block.type === "heading_1" || block.type === "heading_2" || block.type === "heading_3") {
      const richText = block[block.type]?.rich_text ?? [];
      const text = richText.map((t: { plain_text: string }) => t.plain_text).join("");
      const level = block.type === "heading_1" ? 1 : block.type === "heading_2" ? 2 : 3;
      headings.push({ id: block.id, text, level });
    }
  }
  return headings;
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  let allArticles: import("@/types/notion").ArticleMetadata[] = [];
  try {
    allArticles = await getPublishedArticles();
  } catch {
    notFound();
  }

  const article = allArticles.find((a) => a.slug === slug);
  if (!article) notFound();

  let blocks: NotionBlock[] = [];
  try {
    blocks = await getBlocks(article.id);
  } catch {
    blocks = [];
  }

  const headings = extractHeadingsFromBlocks(blocks);

  const sidebarArticles = getSidebarArticles(allArticles, {
    categorySlug: article.categorySlug,
    subcategorySlug: article.subcategorySlug,
  });

  const isPlatform = (PLATFORM_CATEGORIES as readonly string[]).includes(article.categorySlug);
  const isReleaseNotes = article.subcategorySlug === RELEASE_NOTES_SUBCATEGORY;

  // Determine breadcrumb "back" target
  const backHref = isPlatform
    ? "/docs/platform"
    : isReleaseNotes
    ? "/docs/release-notes"
    : `/docs/${article.categorySlug}`;

  const backLabel = isPlatform
    ? "Platform Guides"
    : isReleaseNotes
    ? "Release Notes"
    : article.category;

  return (
    <DocsLayout articles={sidebarArticles} headings={headings}>
      {/* Breadcrumb */}
      <nav style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.8125rem", color: "var(--muted)", marginBottom: "24px", flexWrap: "wrap" }}>
        {isPlatform ? (
          <>
            <Link href="/docs/platform" className="breadcrumb-link">Platform Guides</Link>
            <span style={{ color: "#c0cad4" }}>/</span>
            <Link href={`/docs/${article.categorySlug}`} className="breadcrumb-link">{article.category}</Link>
          </>
        ) : isReleaseNotes ? (
          <>
            <Link href="/docs" className="breadcrumb-link">Docs</Link>
            <span style={{ color: "#c0cad4" }}>/</span>
            <Link href="/docs/release-notes" className="breadcrumb-link">Release Notes</Link>
          </>
        ) : (
          <>
            <Link href="/docs" className="breadcrumb-link">Docs</Link>
            <span style={{ color: "#c0cad4" }}>/</span>
            <Link href={`/docs/${article.categorySlug}`} className="breadcrumb-link">{article.category}</Link>
            {article.subcategory && (
              <>
                <span style={{ color: "#c0cad4" }}>/</span>
                <span>{article.subcategory}</span>
              </>
            )}
          </>
        )}
        <span style={{ color: "#c0cad4" }}>/</span>
        <span>{article.title}</span>
      </nav>

      {/* Article header */}
      <div style={{ marginBottom: "2.5rem", paddingBottom: "2rem", borderBottom: "1px solid var(--border)" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--ink)", letterSpacing: "-0.03em", lineHeight: 1.2, margin: "0 0 8px" }}>
          {article.title}
        </h1>
        {article.description && (
          <p style={{ fontSize: "1.125rem", color: "var(--muted)", margin: "0 0 1rem", lineHeight: 1.6 }}>
            {article.description}
          </p>
        )}
        {article.lastEditedTime && (
          <p style={{ fontSize: "0.75rem", color: "#94a3b8", margin: 0 }}>
            Last updated {formatDate(article.lastEditedTime)}
          </p>
        )}
      </div>

      {/* Article content */}
      <article className="doc-content">
        <NotionRenderer blocks={blocks ?? []} />
      </article>

      {/* Pagination nav */}
      <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: "1px solid var(--border)" }}>
        <Link href={backHref} className="back-link">
          <svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to {backLabel}
        </Link>
      </div>
    </DocsLayout>
  );
}
