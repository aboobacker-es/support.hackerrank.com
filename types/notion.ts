export interface ArticleMetadata {
  id: string;
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  subsection?: string;         // level-3 container page name (if 4-level hierarchy)
  subsectionSlug?: string;
  order: number;
  description: string;
  seoTitle: string;
  lastEditedTime: string;
}

export interface SearchIndexItem {
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  description: string;
}

export type BlockType =
  | "paragraph"
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "bulleted_list_item"
  | "numbered_list_item"
  | "to_do"
  | "toggle"
  | "callout"
  | "quote"
  | "code"
  | "image"
  | "video"
  | "file"
  | "divider"
  | "table"
  | "table_row"
  | "column_list"
  | "column"
  | "child_page"
  | "unsupported";

export interface RichTextItem {
  type: string;
  text?: { content: string; link: { url: string } | null };
  annotations: {
    bold: boolean;
    italic: boolean;
    strikethrough: boolean;
    underline: boolean;
    code: boolean;
    color: string;
  };
  plain_text: string;
  href: string | null;
}

export interface NotionBlock {
  id: string;
  type: BlockType;
  has_children: boolean;
  children?: NotionBlock[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}
