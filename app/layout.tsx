import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/layout/TopNav";
import { getPublishedArticles, buildSearchIndex } from "@/lib/notion/articles";
import type { SearchIndexItem } from "@/types/notion";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { template: "%s | HackerRank Docs", default: "HackerRank Documentation" },
  description: "Official HackerRank documentation and knowledge base.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let searchIndex: SearchIndexItem[] = [];

  try {
    const articles = await getPublishedArticles();
    searchIndex = buildSearchIndex(articles);
  } catch {
    // graceful fallback
  }

  return (
    <html lang="en" className={inter.variable}>
      <body>
        <TopNav searchIndex={searchIndex} />
        {children}
      </body>
    </html>
  );
}
