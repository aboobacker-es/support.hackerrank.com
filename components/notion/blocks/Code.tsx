"use client";

import { NotionBlock } from "@/types/notion";
import { useState } from "react";

interface Props {
  block: NotionBlock;
}

export function Code({ block }: Props) {
  const [copied, setCopied] = useState(false);
  const { rich_text, language, caption } = block.code ?? {};
  const code = (rich_text ?? []).map((t: { plain_text: string }) => t.plain_text).join("");
  const captionText = (caption ?? []).map((t: { plain_text: string }) => t.plain_text).join("");

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="my-5 rounded-lg overflow-hidden border border-slate-200">
      <div className="flex items-center justify-between bg-slate-800 px-4 py-2">
        <span className="text-xs text-slate-400 font-mono">{language ?? "text"}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-slate-400 hover:text-white transition-colors"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="bg-slate-900 text-slate-100 text-sm font-mono p-4 overflow-x-auto leading-6">
        <code>{code}</code>
      </pre>
      {captionText && (
        <p className="text-xs text-slate-500 px-4 py-2 bg-slate-50 border-t border-slate-200">
          {captionText}
        </p>
      )}
    </div>
  );
}
