# CLAUDE.md — HackerRank KB Docs Site

> **Live project file. Update every session.**
> Last updated: 2026-06-03 (session 2)

---

## Project Overview

A customer-facing documentation website powered by Notion as the CMS, built with Next.js 15 and deployed on Vercel. Stripe-docs-style UI: dark green navbar, scoped left sidebar, article content, right-rail TOC, Cmd+K search.

**Content source:** Notion "All Documentation Sections" root page — articles authored in Notion, site auto-refreshes every hour (ISR revalidate: 3600).

---

## Key URLs & IDs

| Resource | Detail |
|---|---|
| Notion root page | `d3ce3b856ae3415394c915c26bc88248` |
| Notion API key | In `.env.local` — starts with `ntn_443065867873...` |
| Dev server | http://localhost:3001 (port 3001 — 3000 is used by Claude project) |
| Target deploy | Vercel (free Hobby plan is sufficient) |

---

## Stack

| Tool | Purpose |
|---|---|
| Next.js 15 (App Router) | Frontend framework |
| TypeScript | Language |
| Tailwind CSS v4 | Installed but mostly unused — site uses **inline styles** |
| `@notionhq/client` | Notion API SDK |
| Vercel ISR | Auto-refresh content every hour |

---

## Critical Styling Rule

**Use inline styles throughout — NOT Tailwind utility classes.**
Tailwind utility classes do not reliably apply in this project. All layout/color/spacing uses `style={{...}}` props.

The only exceptions are CSS classes defined in `app/globals.css`:
- `.product-card` — homepage product card with hover border
- `.article-card` — homepage featured article card
- `.cat-row` — article listing row with hover background
- `.breadcrumb-link` — muted nav link with hover color
- `.back-link` — green back navigation link
- `.doc-content` — article body styles (headings, paragraphs, code, images, etc.)

**Server Components cannot use `onMouseEnter`/`onMouseLeave`** — use CSS `:hover` in globals.css instead. Only Client Components (`"use client"`) can use event handlers.

---

## How to Run

```bash
eval "$(/opt/homebrew/bin/brew shellenv zsh)" && npm run dev -- --port 3001
```
→ http://localhost:3001

Node.js is managed by Homebrew — must source brew env first.

### Production build
```bash
eval "$(/opt/homebrew/bin/brew shellenv zsh)" && npm run build
```

---

## Environment Variables

File: `.env.local` (never commit)

```bash
NOTION_API_KEY=ntn_443065867873...
NOTION_CONTENT_SOURCE=teamspace
NOTION_TEAMSPACE_PAGE_ID=d3ce3b856ae3415394c915c26bc88248
```

---

## Notion Content Structure (3-level hierarchy)

```
Root page (d3ce3b856ae3415394c915c26bc88248)
├── Screen                      → /docs/screen   (78 articles)
│   ├── Getting Started         → sidebar section
│   │   ├── Quick Start Guide   → /docs/screen/quick-start-guide-for-recruiters
│   │   └── ...
│   └── Managing Tests
│       └── ...
├── Interviews                  → /docs/interviews  (43 articles)
├── Chakra                      → /docs/chakra       (7 articles)
├── Engage                      → /docs/engage       (9 articles)
├── SkillUp                     → /docs/skillup     (21 articles)
├── Library                     → /docs/library     (24 articles)
├── Settings                    → /docs/settings    (51 articles)
├── Integrations                → /docs/integrations (54 articles)
└── General Help                → /docs/general-help (28 articles)
    ├── Release Notes           ← subcategorySlug: "release-notes"
    │   ├── April 2026 Release Notes
    │   └── ...
    └── Academy, Contact Us, etc.
```

Page name in Notion → category/subcategory label on site. Hierarchy is read automatically by `lib/notion/teamspace.ts`.

**If you rename a Notion category**, update the slugs in `lib/nav-config.ts`.

---

## Navigation Structure

Matches both the top nav and the landing page sections.

| Nav item | Links to | Sidebar shows |
|---|---|---|
| Product guides → Screen | First Screen article | Screen articles only |
| Product guides → Interview | First Interviews article | Interviews articles only |
| Product guides → Engage | First Engage article | Engage articles only |
| Product guides → SkillUp | First SkillUp article | SkillUp articles only |
| Product guides → Chakra | First Chakra article | Chakra articles only |
| Platform guides | First Library article | Library + Settings combined |
| Integrations | First Integrations article | Integrations only |
| Release notes | First release note article | Release notes only |
| More → General Help | First General Help article | General Help (excl. release notes) |

All `/docs/[category]` pages, `/docs/platform`, and `/docs/release-notes` **redirect** to their first article — no listing page shown.

---

## Folder Structure

```
/
├── app/
│   ├── layout.tsx                  # Root layout — TopNav + search index
│   ├── page.tsx                    # Redirects → /docs
│   ├── globals.css                 # Design tokens + CSS hover classes
│   └── docs/
│       ├── page.tsx                # Landing: Product guides + More + Featured articles
│       ├── platform/
│       │   └── page.tsx            # Redirects → first Library article
│       ├── release-notes/
│       │   └── page.tsx            # Redirects → first release note
│       ├── [category]/
│       │   ├── page.tsx            # Redirects → first article in category
│       │   └── [slug]/
│       │       └── page.tsx        # Article page (ISR 3600s)
├── components/
│   ├── layout/
│   │   ├── DocsLayout.tsx          # 260px sidebar + content + 224px TOC
│   │   ├── Sidebar.tsx             # Collapsible subcategories, Stripe-style indent
│   │   ├── TopNav.tsx              # Dark green navbar, product dropdown, More dropdown
│   │   └── TableOfContents.tsx     # Right rail "ON THIS PAGE"
│   └── notion/
│       ├── NotionRenderer.tsx      # Block router
│       └── blocks/
│           ├── RichText.tsx
│           ├── Heading.tsx
│           ├── Paragraph.tsx
│           ├── Callout.tsx         # 💡=blue ⚠️=yellow 🚨=red ✅=green
│           ├── Code.tsx            # Dark block + copy button
│           ├── Lists.tsx
│           ├── Table.tsx
│           ├── ImageBlock.tsx      # No border/shadow — clean display
│           ├── Toggle.tsx
│           └── Quote.tsx
├── lib/
│   ├── nav-config.ts               # PRODUCT_CATEGORIES, PLATFORM_CATEGORIES, getSidebarArticles()
│   ├── notion/
│   │   ├── client.ts               # Singleton NotionClient (server-only)
│   │   ├── articles.ts             # getPublishedArticles(), getArticleBySlug(), buildSearchIndex()
│   │   ├── blocks.ts               # getBlocks() — recursive, cursor pagination, unstable_cache
│   │   └── teamspace.ts            # 3-level page walker, concurrency limiter, unstable_cache
│   └── utils.ts                    # slugify(), formatDate()
├── types/
│   └── notion.ts                   # ArticleMetadata, SearchIndexItem, NotionBlock, RichTextItem
├── .env.local                      # Local secrets — NOT committed
├── next.config.ts                  # Image remote patterns (Notion S3 URLs)
└── vercel.json                     # Vercel config
```

---

## Key lib/nav-config.ts

If Notion category names/slugs change, update these:

```typescript
export const PRODUCT_CATEGORIES = ['screen', 'interviews', 'chakra', 'engage', 'skillup']
export const PLATFORM_CATEGORIES = ['library', 'settings']
export const RELEASE_NOTES_SUBCATEGORY = 'release-notes'
```

`getSidebarArticles(articles, { categorySlug, subcategorySlug, section })` — returns scoped article list for the sidebar based on current context.

---

## Notion Block Support

| Block type | Rendered as |
|---|---|
| `heading_1/2/3` | `<h2/h3/h4>` with anchor ID for TOC |
| `paragraph` | `<p>` with rich text |
| `bulleted_list_item` | `<ul>` grouped |
| `numbered_list_item` | `<ol>` grouped |
| `callout` | Colored alert box |
| `code` | Dark block, language label, copy button |
| `table` / `table_row` | Table with header row |
| `image` | `<Image>` unoptimized — no border/shadow |
| `video` | YouTube embed or `<video>` |
| `toggle` | `<details><summary>` |
| `quote` | `<blockquote>` with left border |
| `to_do` | Disabled checkbox |
| `divider` | `<hr>` |
| `column_list` / `column` | 2-column grid |
| `child_page` / unsupported | Silent null |

---

## Content Update Behavior

- **ISR revalidate: 3600** — pages auto-refresh every hour after a visitor hits the stale page
- No manual deploys needed for content changes
- Dev server always fetches live from Notion (no caching)
- **Future upgrade:** Notion webhook → `POST /api/revalidate` → `revalidatePath()` for instant updates

---

## Deployment to Vercel (pending — doing next session)

1. Push code to a GitHub repo
2. Import repo in Vercel dashboard → New Project
3. Framework: Next.js (auto-detected)
4. Add env variables: `NOTION_API_KEY`, `NOTION_CONTENT_SOURCE`, `NOTION_TEAMSPACE_PAGE_ID`
5. Deploy

Free Hobby plan is sufficient for this site.

---

## Notion Integration (already set up)

The integration `hr-kb-docs` (or similar) is already connected to the root Notion page. API key is in `.env.local`.

If new Notion pages are created at the root level, open each in Notion → `···` → **Connections** → add the integration — otherwise the API won't be able to read them.

---

## Known Pitfalls

1. **Node.js not on default PATH** — always source Homebrew: `eval "$(/opt/homebrew/bin/brew shellenv zsh)"`
2. **Notion rate limiting (429)** — `teamspace.ts` uses a concurrency limiter (max 2 concurrent calls); first page load ~28s, cached loads ~100ms
3. **Notion S3 image URLs expire** in ~1 hour — ISR 3600s keeps them fresh
4. **Tailwind utility classes don't work** — use inline styles only (see Critical Styling Rule above)
5. **Server Components can't use event handlers** — use CSS `:hover` classes in globals.css
6. **If Notion category slug changes** — update `PRODUCT_CATEGORIES` / `PLATFORM_CATEGORIES` in `lib/nav-config.ts`

---

## Pending Tasks

- [ ] Push to GitHub and deploy to Vercel (next session)
- [ ] Optional: Notion webhook → on-demand revalidation for instant content updates
- [ ] Optional: User may restructure Notion pages — update nav-config.ts slugs if category names change
