import { NotionBlock } from "@/types/notion";
import { RichText } from "./RichText";

interface Props {
  block: NotionBlock;
}

export function Paragraph({ block }: Props) {
  const richText = block.paragraph?.rich_text ?? [];
  if (richText.length === 0) return <div className="h-4" />;
  return (
    <p className="text-slate-700 leading-7 mb-4">
      <RichText richText={richText} />
    </p>
  );
}
