"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import type { SearchIndexItem } from "@/types/notion";
import { PRODUCT_META } from "@/lib/nav-config";

interface Props {
  searchIndex?: SearchIndexItem[];
  categories?: { name: string; slug: string }[];
}

export function TopNav({ searchIndex = [] }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchIndexItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [productDropOpen, setProductDropOpen] = useState(false);
  const [moreDropOpen, setMoreDropOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const productDropRef = useRef<HTMLDivElement>(null);
  const moreDropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setProductDropOpen(false);
        setMoreDropOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    setResults(
      searchIndex
        .filter(a =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
        )
        .slice(0, 8)
    );
  }, [query, searchIndex]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (productDropRef.current && !productDropRef.current.contains(e.target as Node)) {
        setProductDropOpen(false);
      }
      if (moreDropRef.current && !moreDropRef.current.contains(e.target as Node)) {
        setMoreDropOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navLinkStyle = {
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: 500,
    color: "#374151",
    textDecoration: "none" as const,
    transition: "color 0.15s",
    whiteSpace: "nowrap" as const,
  };

  const dropdownButtonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: 500,
    color: "#374151",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "color 0.15s",
    whiteSpace: "nowrap" as const,
  };

  return (
    <>
      {/* ── Navbar ──────────────────────────────────────────────────── */}
      <header style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        height: "57px",
        padding: "0 24px",
        gap: "24px",
        background: "#ffffff",
        borderBottom: "1px solid #e2e8f0",
      }}>
        {/* Logo */}
        <Link href="/docs" style={{
          display: "flex",
          alignItems: "center",
          gap: "0px",
          flexShrink: 0,
          textDecoration: "none",
        }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-light.png"
            alt="HackerRank"
            style={{ height: "30px", width: "auto", display: "block", marginTop: "-2px" }}
          />
          <span style={{ fontWeight: 500, fontSize: "13px", color: "#9ca3af", letterSpacing: "0.02em" }}>Docs</span>
        </Link>

        {/* Left nav links */}
        <nav style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "14px", marginLeft: "8px" }}>

          {/* Product guides dropdown */}
          <div style={{ position: "relative" }} ref={productDropRef}>
            <button
              onClick={() => { setProductDropOpen(!productDropOpen); setMoreDropOpen(false); }}
              style={dropdownButtonStyle}
              onMouseEnter={e => (e.currentTarget.style.color = "#111827")}
              onMouseLeave={e => (e.currentTarget.style.color = "#374151")}
            >
              Product guides
              <svg
                style={{
                  width: "14px",
                  height: "14px",
                  transition: "transform 0.2s",
                  transform: productDropOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {productDropOpen && (
              <div style={{
                position: "absolute",
                top: "100%",
                left: 0,
                marginTop: "8px",
                width: "300px",
                background: "#ffffff",
                border: "1px solid #e3e8ee",
                borderRadius: "10px",
                boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
                padding: "8px 0",
                zIndex: 50,
                overflow: "hidden",
              }}>
                <span style={{
                  display: "block",
                  padding: "8px 20px",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#697386",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}>
                  Products
                </span>
                {Object.entries(PRODUCT_META).map(([slug, meta]) => (
                  <Link
                    key={slug}
                    href={`/docs/${slug}`}
                    onClick={() => setProductDropOpen(false)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "10px 20px",
                      textDecoration: "none",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#f6f9fc")}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                  >
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "#1a1a2e" }}>{meta.label}</span>
                    <span style={{ fontSize: "12px", color: "#697386", marginTop: "2px" }}>{meta.description}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Platform guides */}
          <Link
            href="/docs/platform"
            style={navLinkStyle}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#111827")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#374151")}
          >
            Platform guides
          </Link>

          {/* Integrations */}
          <Link
            href="/docs/integrations"
            style={navLinkStyle}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#111827")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#374151")}
          >
            Integrations
          </Link>

          {/* Release notes */}
          <Link
            href="/docs/release-notes"
            style={navLinkStyle}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#111827")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#374151")}
          >
            Release notes
          </Link>

          {/* More dropdown */}
          <div style={{ position: "relative" }} ref={moreDropRef}>
            <button
              onClick={() => { setMoreDropOpen(!moreDropOpen); setProductDropOpen(false); }}
              style={dropdownButtonStyle}
              onMouseEnter={e => (e.currentTarget.style.color = "#111827")}
              onMouseLeave={e => (e.currentTarget.style.color = "#374151")}
            >
              More
              <svg
                style={{
                  width: "14px",
                  height: "14px",
                  transition: "transform 0.2s",
                  transform: moreDropOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {moreDropOpen && (
              <div style={{
                position: "absolute",
                top: "100%",
                left: 0,
                marginTop: "8px",
                width: "200px",
                background: "#ffffff",
                border: "1px solid #e3e8ee",
                borderRadius: "10px",
                boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
                padding: "8px 0",
                zIndex: 50,
                overflow: "hidden",
              }}>
                <Link
                  href="/docs/general-help"
                  onClick={() => setMoreDropOpen(false)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "10px 20px",
                    textDecoration: "none",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#f6f9fc")}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                >
                  <span style={{ fontSize: "14px", fontWeight: 600, color: "#1a1a2e" }}>General Help</span>
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Right side */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Search trigger */}
          <button
            onClick={() => { setSearchOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              borderRadius: "6px",
              padding: "0 12px",
              height: "32px",
              background: "#f3f4f6",
              border: "1px solid #e5e7eb",
              color: "#6b7280",
              cursor: "pointer",
              transition: "background 0.15s",
              whiteSpace: "nowrap",
            }}
          >
            <svg style={{ width: "14px", height: "14px", flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Search</span>
            <kbd style={{ marginLeft: "8px", fontSize: "11px", borderRadius: "4px", padding: "2px 6px", background: "#ffffff", color: "#9ca3af", border: "1px solid #d1d5db" }}>⌘K</kbd>
          </button>

          <a
            href="https://www.hackerrank.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: "13px", fontWeight: 500, color: "#374151", textDecoration: "none", transition: "color 0.15s", whiteSpace: "nowrap" }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#111827")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#374151")}
          >
            HackerRank.com ↗
          </a>
        </div>
      </header>

      {/* ── Search modal ────────────────────────────────────────────── */}
      {searchOpen && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 60,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          paddingTop: "15vh",
          padding: "15vh 16px 0",
        }}>
          <div
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }}
            onClick={() => setSearchOpen(false)}
          />
          <div style={{
            position: "relative",
            width: "100%",
            maxWidth: "576px",
            background: "#ffffff",
            borderRadius: "12px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            overflow: "hidden",
            border: "1px solid #e3e8ee",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderBottom: "1px solid #e3e8ee" }}>
              <svg style={{ width: "16px", height: "16px", flexShrink: 0, color: "#697386" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search documentation..."
                style={{ flex: 1, fontSize: "14px", outline: "none", border: "none", color: "#1a1a2e", background: "transparent" }}
              />
              <kbd style={{ fontSize: "11px", borderRadius: "4px", padding: "2px 6px", background: "#f6f9fc", border: "1px solid #e3e8ee", color: "#697386" }}>Esc</kbd>
            </div>

            {results.length > 0 && (
              <ul style={{ maxHeight: "320px", overflowY: "auto", listStyle: "none", margin: 0, padding: 0 }}>
                {results.map(r => (
                  <li key={r.slug} style={{ borderTop: "1px solid #e3e8ee" }}>
                    <Link
                      href={`/docs/${r.categorySlug}/${r.slug}`}
                      onClick={() => { setSearchOpen(false); setQuery(""); }}
                      style={{ display: "flex", flexDirection: "column", padding: "12px 16px", textDecoration: "none", transition: "background 0.1s" }}
                      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "#f6f9fc")}
                      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                    >
                      <span style={{ fontSize: "14px", fontWeight: 500, color: "#1a1a2e" }}>{r.title}</span>
                      <span style={{ fontSize: "12px", marginTop: "2px", color: "#697386" }}>
                        {r.category}{r.subcategory ? ` › ${r.subcategory}` : ""}
                        {r.description ? ` · ${r.description.slice(0, 70)}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {query && results.length === 0 && (
              <div style={{ padding: "32px 16px", textAlign: "center", fontSize: "14px", color: "#697386" }}>
                No results for &ldquo;{query}&rdquo;
              </div>
            )}

            {!query && (
              <div style={{ padding: "24px 16px", textAlign: "center", fontSize: "14px", color: "#697386" }}>
                Start typing to search all documentation
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
