# HackerRank KB Docs

Notion-powered documentation site. Next.js 15 + Tailwind + Vercel.

## Quick start

```bash
npm install
cp .env.local .env.local   # fill in values
npm run dev
```

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NOTION_API_KEY` | Always | Internal Notion integration token |
| `NOTION_CONTENT_SOURCE` | Testing | Set to `teamspace` to read from existing Notion pages |
| `NOTION_TEAMSPACE_PAGE_ID` | When `teamspace` | Page ID of the Technical Documentation root page |
| `NOTION_DATABASE_ID` | Production | KB Articles database ID (when not using teamspace mode) |

## Content modes

### Testing mode (existing Notion pages)
Set `NOTION_CONTENT_SOURCE=teamspace` and `NOTION_TEAMSPACE_PAGE_ID=<id>`.

Structure expected in Notion:
```
Technical Documentation (root page)   ← NOTION_TEAMSPACE_PAGE_ID
  ├── Tests                            ← category (child pages)
  │   ├── Create test                  ← article
  │   └── Report Settings              ← article
  ├── Reports
  │   └── ...
```

### Production mode (Notion database)
Leave `NOTION_CONTENT_SOURCE` blank. Set `NOTION_DATABASE_ID`.

Create a Notion database with these properties:
- **Title** (title)
- **Slug** (rich_text) — e.g. `create-test`
- **Category** (select)
- **Status** (select): `Draft` | `Published` | `Archived`
- **Order** (number)
- **SEO Title** (rich_text)
- **Description** (rich_text)

Only articles with Status = `Published` appear on the site.

## Deploy to Vercel

1. Push this repo to GitHub
2. Import in Vercel dashboard
3. Add environment variables
4. Deploy

Content refreshes automatically every 60 seconds (ISR).
