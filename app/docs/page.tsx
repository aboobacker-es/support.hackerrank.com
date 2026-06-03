import { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles } from "@/lib/notion/articles";
import { PRODUCT_META, PLATFORM_CATEGORIES, RELEASE_NOTES_SUBCATEGORY } from "@/lib/nav-config";
import type { ArticleMetadata } from "@/types/notion";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Documentation",
  description: "HackerRank Help Center documentation and knowledge base.",
};

const PRODUCT_COLORS: Record<string, string> = {
  screen:      "#16a34a",
  interviews:  "#2563eb",
  engage:      "#ea580c",
  skillup:     "#e11d48",
  chakra:      "#2EC866",
  library:     "#7c3aed",
  integration: "#0891b2",
  settings:    "#d97706",
};

function productColor(slug: string): string {
  return PRODUCT_COLORS[slug] ?? "#6b7280";
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#94a3b8",
      margin: "0 0 16px",
    }}>
      {children}
    </h2>
  );
}

export default async function DocsPage() {
  let articles: ArticleMetadata[] = [];
  try {
    articles = await getPublishedArticles();
  } catch {
    // Notion unavailable
  }

  // Build counts per category
  const countBySlug: Record<string, number> = {};
  for (const a of articles) {
    countBySlug[a.categorySlug] = (countBySlug[a.categorySlug] ?? 0) + 1;
  }

  // Release notes: general-help articles with subcategory = release-notes
  const releaseNotesCount = articles.filter(
    a => a.categorySlug === "general-help" && a.subcategorySlug === RELEASE_NOTES_SUBCATEGORY
  ).length;

  // General Help: general-help articles excluding release notes
  const generalHelpCount = articles.filter(
    a => a.categorySlug === "general-help" && a.subcategorySlug !== RELEASE_NOTES_SUBCATEGORY
  ).length;

  // Platform: sum of library + settings
  const platformCount = PLATFORM_CATEGORIES.reduce((sum, slug) => sum + (countBySlug[slug] ?? 0), 0);

  // Integrations count
  const integrationsCount = countBySlug["integrations"] ?? 0;

  // Featured: first 9 articles (products only)
  const featuredArticles = articles
    .filter(a => Object.keys(PRODUCT_META).includes(a.categorySlug))
    .slice(0, 9);

  return (
    <div style={{ background: "#f8fafc", minHeight: "calc(100vh - 57px)" }}>

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div style={{
        backgroundImage: "url('/hero-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center 65%",
        borderBottom: "1px solid #e2e8f0",
        padding: "80px 0 64px",
      }}>
        <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 32px" }}>
          <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.25rem)", fontWeight: 700, color: "#ffffff", margin: "0 0 10px", letterSpacing: "-0.03em", lineHeight: 1.2 }}>
            HackerRank Documentation
          </h1>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.6 }}>
            Explore guides and resources for all HackerRank products.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 32px" }}>

        {/* ── Product guides ────────────────────────────────────────── */}
        <section style={{ padding: "40px 0", borderBottom: "1px solid #e2e8f0" }}>
          <SectionLabel>Product guides</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
            {Object.entries(PRODUCT_META).map(([slug, meta]) => (
              <Link key={slug} href={`/docs/${slug}`} className="product-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px", padding: "20px" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/logo-${slug}.svg`} alt={meta.label} style={{ width: "36px", height: "36px", marginBottom: "6px", objectFit: "contain" }} />
                <span style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a" }}>{meta.label}</span>
                <span style={{ fontSize: "0.8125rem", color: "#64748b", lineHeight: 1.5 }}>{meta.description}</span>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>
                  {countBySlug[slug] ?? 0} article{(countBySlug[slug] ?? 0) !== 1 ? "s" : ""}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Platform guides · Integrations · Release notes · General Help ── */}
        <section style={{ padding: "40px 0", borderBottom: "1px solid #e2e8f0" }}>
          <SectionLabel>More</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>

            {/* Platform guides */}
            <Link href="/docs/platform" className="product-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "4px", padding: "16px" }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#0f172a" }}>Platform Guides</span>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Library &amp; Settings</span>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>
                {platformCount} article{platformCount !== 1 ? "s" : ""}
              </span>
            </Link>

            {/* Integrations */}
            <Link href="/docs/integrations" className="product-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "4px", padding: "16px" }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#0f172a" }}>Integrations</span>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>ATS &amp; platform connectors</span>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>
                {integrationsCount} article{integrationsCount !== 1 ? "s" : ""}
              </span>
            </Link>

            {/* Release notes */}
            <Link href="/docs/release-notes" className="product-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "4px", padding: "16px" }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#0f172a" }}>Release Notes</span>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>What&apos;s new</span>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>
                {releaseNotesCount} article{releaseNotesCount !== 1 ? "s" : ""}
              </span>
            </Link>

            {/* General Help */}
            <Link href="/docs/general-help" className="product-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "4px", padding: "16px" }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#0f172a" }}>General Help</span>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>FAQs &amp; support</span>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>
                {generalHelpCount} article{generalHelpCount !== 1 ? "s" : ""}
              </span>
            </Link>

          </div>
        </section>

        {/* ── Featured articles ────────────────────────────────────── */}
        {featuredArticles.length > 0 && (
          <section style={{ padding: "40px 0" }}>
            <SectionLabel>Featured articles</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
              {featuredArticles.map(article => (
                <Link key={article.id} href={`/docs/${article.categorySlug}/${article.slug}`} className="article-card">
                  <span style={{ fontSize: "0.6875rem", fontWeight: 600, color: productColor(article.categorySlug), textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {PRODUCT_META[article.categorySlug]?.label ?? article.category}
                  </span>
                  <span style={{ fontSize: "0.9375rem", fontWeight: 600, color: "#0f172a", lineHeight: 1.3 }}>
                    {article.title}
                  </span>
                  {article.description && (
                    <span style={{ fontSize: "0.8125rem", color: "#64748b", lineHeight: 1.5 }}>
                      {article.description}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
