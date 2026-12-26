"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

interface MathMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Ensures display math blocks ($$...$$) and step labels render on their own
 * clean block paragraphs in remark-math / CommonMark, both for seeded content
 * and live Gemini-generated explanations.
 */
function normalizeMathMarkdown(input: string): string {
  if (!input) return "";
  return input
    // Keep each $$...$$ expression intact with blank lines around the block
    .replace(/\$\$([\s\S]*?)\$\$/g, (_match, expr: string) => {
      const cleaned = expr.trim();
      if (!cleaned) return "";
      return `\n\n$$\n${cleaned}\n$$\n\n`;
    })
    // Ensure single-newline step/check labels start a new paragraph
    .replace(
      /([^\n])\n(\*\*(?:Step \d+|Check|Quick check|Common trap|Result|Marking Scheme|Note|\([a-d]\)))/g,
      "$1\n\n$2"
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function MathMarkdown({ content, className = "" }: MathMarkdownProps) {
  const normalized = normalizeMathMarkdown(content);
  return (
    <div className={`math-prose ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
