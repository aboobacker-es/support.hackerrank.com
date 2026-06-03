import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";

interface Props {
  block: NotionBlock;
}

export function Quote({ block }: Props) {
  const richText = block.quote?.rich_text ?? [];
  return (
    <blockquote className="border-l-4 border-slate-300 pl-4 my-5 text-slate-600 italic">
      <RichText richText={richText} />
    </blockquote>
  );
}
