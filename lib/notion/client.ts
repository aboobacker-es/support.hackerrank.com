import { Client } from "@notionhq/client";

let client: Client | null = null;

export function getNotionClient(): Client {
  if (!client) {
    if (!process.env.NOTION_API_KEY) {
      throw new Error("NOTION_API_KEY environment variable is not set");
    }
    client = new Client({ auth: process.env.NOTION_API_KEY, timeoutMs: 10000 });
  }
  return client;
}
