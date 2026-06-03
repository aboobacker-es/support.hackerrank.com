import { RichTextItem } from "@/types/notion";

interface Props {
  richText: RichTextItem[];
}

export function RichText({ richText }: Props) {
  return (
    <>
      {richText.map((item, i) => {
        const { bold, italic, strikethrough, underline, code } = item.annotations;
        let content: React.ReactNode = item.plain_text;

        if (code) {
          content = (
            <code key={i} className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[0.85em] font-mono">
              {content}
            </code>
          );
        } else {
          if (bold) content = <strong key={`b-${i}`}>{content}</strong>;
          if (italic) content = <em key={`em-${i}`}>{content}</em>;
          if (strikethrough) content = <s key={`s-${i}`}>{content}</s>;
          if (underline) content = <u key={`u-${i}`}>{content}</u>;
        }

        if (item.href) {
          content = (
            <a
              key={`a-${i}`}
              href={item.href}
              className="text-blue-600 hover:text-blue-800 underline underline-offset-2"
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {content}
            </a>
          );
        }

        return <span key={i}>{content}</span>;
      })}
    </>
  );
}
