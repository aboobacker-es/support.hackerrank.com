import { NotionBlock } from "@/types/notion";
import Image from "next/image";

interface Props {
  block: NotionBlock;
}

export function ImageBlock({ block }: Props) {
  const { type } = block.image ?? {};
  const url =
    type === "external"
      ? block.image?.external?.url
      : block.image?.file?.url;

  const caption = (block.image?.caption ?? [])
    .map((t: { plain_text: string }) => t.plain_text)
    .join("");

  if (!url) return null;

  return (
    <figure style={{ margin: "1.5rem 0" }}>
      <Image
        src={url}
        alt={caption || "Article image"}
        width={800}
        height={450}
        style={{ width: "100%", height: "auto", display: "block", borderRadius: "4px" }}
        unoptimized
      />
      {caption && (
        <figcaption style={{ textAlign: "center", fontSize: "0.75rem", color: "#94a3b8", marginTop: "8px" }}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
