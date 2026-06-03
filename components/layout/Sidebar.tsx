"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { ArticleMetadata } from "@/types/notion";

interface Props {
  articles: ArticleMetadata[];
}

type SubsectionMap = Map<string, { slug: string; articles: ArticleMetadata[] }>;
type SubcategoryEntry = {
  slug: string;
  directArticles: ArticleMetadata[];
  subsections: SubsectionMap;
};

export function Sidebar({ articles }: Props) {
  const pathname = usePathname();

  // Build: category → subcategory → (direct articles + subsections → articles)
  const categoryMap = new Map<string, { slug: string; subcategories: Map<string, SubcategoryEntry> }>();

  for (const article of articles) {
    if (!categoryMap.has(article.category)) {
      categoryMap.set(article.category, { slug: article.categorySlug, subcategories: new Map() });
    }
    const cat = categoryMap.get(article.category)!;
    if (!cat.subcategories.has(article.subcategory)) {
      cat.subcategories.set(article.subcategory, { slug: article.subcategorySlug, directArticles: [], subsections: new Map() });
    }
    const sub = cat.subcategories.get(article.subcategory)!;

    if (article.subsection && article.subsectionSlug) {
      if (!sub.subsections.has(article.subsection)) {
        sub.subsections.set(article.subsection, { slug: article.subsectionSlug, articles: [] });
      }
      sub.subsections.get(article.subsection)!.articles.push(article);
    } else {
      sub.directArticles.push(article);
    }
  }

  const activeArticle = articles.find(a => pathname === `/docs/${a.categorySlug}/${a.slug}`);

  const [openSubs, setOpenSubs] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (activeArticle) {
      initial.add(`${activeArticle.categorySlug}::${activeArticle.subcategorySlug}`);
      if (activeArticle.subsectionSlug) {
        initial.add(`${activeArticle.categorySlug}::${activeArticle.subcategorySlug}::${activeArticle.subsectionSlug}`);
      }
    }
    return initial;
  });

  useEffect(() => {
    if (activeArticle) {
      setOpenSubs(prev => {
        const next = new Set(prev);
        next.add(`${activeArticle.categorySlug}::${activeArticle.subcategorySlug}`);
        if (activeArticle.subsectionSlug) {
          next.add(`${activeArticle.categorySlug}::${activeArticle.subcategorySlug}::${activeArticle.subsectionSlug}`);
        }
        return next;
      });
    }
  }, [pathname, activeArticle]);

  function toggle(key: string) {
    setOpenSubs(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function ArticleLink({ article }: { article: ArticleMetadata }) {
    const href = `/docs/${article.categorySlug}/${article.slug}`;
    const isActive = pathname === href;
    return (
      <li key={article.id}>
        <Link
          href={href}
          style={{
            display: "block",
            fontSize: "0.8125rem",
            fontWeight: isActive ? 500 : 400,
            color: isActive ? "var(--brand)" : "#425466",
            padding: "5px 8px 5px 14px",
            textDecoration: "none",
            transition: "color 0.1s",
            borderLeft: isActive ? "2px solid var(--brand)" : "2px solid transparent",
            marginLeft: "-1px",
          }}
          onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
          onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = "#425466"; }}
        >
          {article.title}
        </Link>
      </li>
    );
  }

  return (
    <nav style={{ fontFamily: "var(--font-base)", fontSize: "14px" }}>
      <div style={{ paddingBottom: "2rem" }}>
        {Array.from(categoryMap.entries()).map(([category, { slug: catSlug, subcategories }]) => (
          <div key={category} style={{ marginBottom: "4px" }}>
            {/* Level 1: category header */}
            <div style={{
              fontSize: "0.8125rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              color: "var(--ink)",
              padding: "16px 16px 6px",
              borderTop: "1px solid var(--border)",
            }}>
              {category}
            </div>

            {/* Level 2: subcategories */}
            {Array.from(subcategories.entries()).map(([subcategory, { slug: subSlug, directArticles, subsections }]) => {
              const subKey = `${catSlug}::${subSlug}`;
              const isSubOpen = openSubs.has(subKey);
              const allSubArticles = [
                ...directArticles,
                ...Array.from(subsections.values()).flatMap(s => s.articles),
              ];
              const isActiveSection = allSubArticles.some(a => pathname === `/docs/${a.categorySlug}/${a.slug}`);

              return (
                <div key={subcategory}>
                  <button
                    onClick={() => toggle(subKey)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      textAlign: "left",
                      fontSize: "0.875rem",
                      fontWeight: 400,
                      color: isActiveSection ? "var(--brand)" : "#425466",
                      padding: "5px 8px 5px 12px",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      transition: "color 0.1s",
                    }}
                    onMouseEnter={e => { if (!isActiveSection) (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
                    onMouseLeave={e => { if (!isActiveSection) (e.currentTarget as HTMLElement).style.color = "#425466"; }}
                  >
                    <span style={{
                      display: "inline-block",
                      width: "16px",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      color: "#8898aa",
                      flexShrink: 0,
                      transition: "transform 0.15s ease",
                      transform: isSubOpen ? "rotate(90deg)" : "rotate(0deg)",
                      transformOrigin: "center",
                    }}>
                      &gt;
                    </span>
                    {subcategory}
                  </button>

                  {isSubOpen && (
                    <div style={{ margin: "2px 0 4px 20px", borderLeft: "1px solid #e3e8ee" }}>

                      {/* Direct articles (no subsection) */}
                      {directArticles.length > 0 && (
                        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                          {directArticles.map(article => <ArticleLink key={article.id} article={article} />)}
                        </ul>
                      )}

                      {/* Level 3: subsections */}
                      {Array.from(subsections.entries()).map(([subsection, { slug: ssSlug, articles: ssArticles }]) => {
                        const ssKey = `${catSlug}::${subSlug}::${ssSlug}`;
                        const isSsOpen = openSubs.has(ssKey);
                        const isActiveSs = ssArticles.some(a => pathname === `/docs/${a.categorySlug}/${a.slug}`);

                        return (
                          <div key={subsection}>
                            <button
                              onClick={() => toggle(ssKey)}
                              style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                textAlign: "left",
                                fontSize: "0.8125rem",
                                fontWeight: 400,
                                color: isActiveSs ? "var(--brand)" : "#425466",
                                padding: "5px 8px 5px 14px",
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                transition: "color 0.1s",
                              }}
                              onMouseEnter={e => { if (!isActiveSs) (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
                              onMouseLeave={e => { if (!isActiveSs) (e.currentTarget as HTMLElement).style.color = "#425466"; }}
                            >
                              <span style={{
                                display: "inline-block",
                                width: "14px",
                                fontSize: "0.65rem",
                                fontWeight: 700,
                                color: "#8898aa",
                                flexShrink: 0,
                                transition: "transform 0.15s ease",
                                transform: isSsOpen ? "rotate(90deg)" : "rotate(0deg)",
                                transformOrigin: "center",
                              }}>
                                &gt;
                              </span>
                              {subsection}
                            </button>

                            {/* Level 4: articles under subsection */}
                            {isSsOpen && (
                              <ul style={{ listStyle: "none", margin: "2px 0 4px 22px", padding: 0, borderLeft: "1px solid #e3e8ee" }}>
                                {ssArticles.map(article => <ArticleLink key={article.id} article={article} />)}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
