"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeRaw from "rehype-raw";
import Image from "next/image";
import type { Components } from "react-markdown";
import type { ClassAttributes, HTMLAttributes } from "react";
import type { ExtraProps } from "react-markdown";

type DivProps = ClassAttributes<HTMLDivElement> &
  HTMLAttributes<HTMLDivElement> &
  ExtraProps;

const CALLOUT_STYLES: Record<
  string,
  { border: string; bg: string; label: string }
> = {
  "callout-note": {
    border: "border-blue-400",
    bg: "bg-blue-50",
    label: "Note",
  },
  "callout-tip": {
    border: "border-green-400",
    bg: "bg-green-50",
    label: "Tip",
  },
  "callout-important": {
    border: "border-yellow-400",
    bg: "bg-yellow-50",
    label: "Important",
  },
  "callout-warning": {
    border: "border-red-400",
    bg: "bg-red-50",
    label: "Warning",
  },
};

const components: Components = {
  // Headings — shift down one level since article title is the page H1
  h1: ({ children, id }) => (
    <h2 id={id} className="text-2xl font-semibold text-slate-900 mt-10 mb-4 scroll-mt-20">
      {children}
    </h2>
  ),
  h2: ({ children, id }) => (
    <h3 id={id} className="text-xl font-semibold text-slate-800 mt-8 mb-3 scroll-mt-20">
      {children}
    </h3>
  ),
  h3: ({ children, id }) => (
    <h4 id={id} className="text-base font-semibold text-slate-700 mt-6 mb-2 scroll-mt-20">
      {children}
    </h4>
  ),

  // Block elements
  p: ({ children }) => (
    <p className="text-slate-700 leading-7 mb-4">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc list-outside pl-6 mb-4 space-y-1 text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-outside pl-6 mb-4 space-y-1 text-slate-700">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-7">{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-slate-300 pl-4 my-5 text-slate-600 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8 border-slate-200" />,

  // Inline elements
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-blue-600 hover:text-blue-800 underline underline-offset-2"
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  ),

  // Code
  code: ({ children, className }) => {
    const isBlock = className?.startsWith("language-");
    if (isBlock) {
      const lang = className?.replace("language-", "") ?? "text";
      return (
        <div className="my-5 rounded-lg overflow-hidden border border-slate-200">
          <div className="bg-slate-800 px-4 py-2">
            <span className="text-xs text-slate-400 font-mono">{lang}</span>
          </div>
          <pre className="bg-slate-900 text-slate-100 text-sm font-mono p-4 overflow-x-auto leading-6">
            <code>{children}</code>
          </pre>
        </div>
      );
    }
    return (
      <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[0.85em] font-mono">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <>{children}</>,

  // Tables
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm text-left">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-green-50 border-b border-slate-200">{children}</thead>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="border-t border-slate-100">{children}</tr>,
  th: ({ children }) => (
    <th className="px-4 py-3 font-semibold text-slate-700 whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-slate-600">{children}</td>
  ),

  // Images
  img: ({ src, alt }) => {
    if (!src) return null;
    return (
      <figure className="my-6">
        <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt ?? ""} className="w-full h-auto" loading="lazy" />
        </div>
        {alt && alt !== "" && (
          <figcaption className="text-center text-xs text-slate-500 mt-2">
            {alt}
          </figcaption>
        )}
      </figure>
    );
  },

  // Callout divs — handles <div class="callout-note|tip|important|warning">
  div: ({ className, children }: DivProps) => {
    const style = className ? CALLOUT_STYLES[className] : undefined;
    if (style) {
      return (
        <div
          className={`flex gap-3 rounded-lg border-l-4 px-4 py-3 my-5 ${style.border} ${style.bg}`}
        >
          <div className="text-sm text-slate-700 leading-6">
            <strong>{style.label}:</strong>{" "}
            {children}
          </div>
        </div>
      );
    }
    return <div className={className}>{children}</div>;
  },
};

interface Props {
  content: string;
}

export function MarkdownRenderer({ content }: Props) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeSlug, rehypeRaw]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}
