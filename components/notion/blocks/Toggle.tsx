import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";
import { NotionRenderer } from "../NotionRenderer";

interface Props {
  block: NotionBlock;
}

export function Toggle({ block }: Props) {
  const richText = block.toggle?.rich_text ?? [];
  const children = block.children ?? [];

  return (
    <details className="my-3 group">
      <summary className="flex cursor-pointer items-center gap-2 text-slate-700 font-medium hover:text-slate-900 list-none">
        <span className="text-slate-400 group-open:rotate-90 transition-transform">▶</span>
        <RichText richText={richText} />
      </summary>
      {children.length > 0 && (
        <div className="ml-5 mt-2 border-l-2 border-slate-200 pl-4">
          <NotionRenderer blocks={children} />
        </div>
      )}
    </details>
  );
}
