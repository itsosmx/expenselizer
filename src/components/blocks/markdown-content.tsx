"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface IMarkdownContentProps {
  content: string;
}

export default function MarkdownContent({ content }: IMarkdownContentProps) {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
