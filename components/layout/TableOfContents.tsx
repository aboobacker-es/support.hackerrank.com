"use client";

import { useEffect, useState } from "react";

interface Heading { id: string; text: string; level: number; }
interface Props { headings: Heading[]; }

export function TableOfContents({ headings }: Props) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (headings.length === 0) return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -60% 0px" }
    );
    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  // Indent relative to the minimum heading level present (H1 or H2 as base)
  const minLevel = Math.min(...headings.map(h => h.level));

  return (
    <nav style={{ borderLeft: "1px solid var(--border)", paddingLeft: 0 }}>
      <p style={{
        fontSize: "0.6875rem",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "var(--muted)",
        padding: "0 0 12px 16px",
        margin: 0,
      }}>
        On this page
      </p>

      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {headings.map(({ id, text, level }) => {
          const isActive = activeId === id;
          const indent = 16 + (level - minLevel) * 12;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                style={{
                  display: "block",
                  padding: "4px 16px",
                  paddingLeft: `${indent}px`,
                  fontSize: "0.8125rem",
                  lineHeight: 1.5,
                  textDecoration: "none",
                  color: isActive ? "var(--brand)" : "var(--muted)",
                  fontWeight: isActive ? 500 : 400,
                  transition: "color 0.1s",
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = "var(--muted)"; }}
              >
                {text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
