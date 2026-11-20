import type { ReactNode } from "react";
import "katex/dist/katex.min.css";
import { maskMath, renderMathHtml, splitMasked, type MathSpan } from "../lib/mathText";

const inlineTokenPattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;

function MathNode({ span }: { span: MathSpan }) {
  return (
    <span
      className={span.display ? "math-display" : "math-inline"}
      dangerouslySetInnerHTML={{ __html: renderMathHtml(span) }}
    />
  );
}

// Text from maskMath may hold math markers; each marker becomes a KaTeX node in its place.
function renderPlain(text: string, math: MathSpan[], keyPrefix: string): ReactNode[] {
  return splitMasked(text).map((part, index) =>
    typeof part === "string" ? part : <MathNode key={`${keyPrefix}-${index}`} span={math[part]} />,
  );
}

function renderInline(source: string): ReactNode[] {
  const { text, math } = maskMath(source);
  return text.split(inlineTokenPattern).flatMap((part, index) => {
    // Odd positions hold the matched tokens; even positions hold the plain text between them.
    if (index % 2 === 0) return renderPlain(part, math, `t${index}`);
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**"))
      return <strong key={index}>{renderPlain(part.slice(2, -2), math, `s${index}`)}</strong>;
    if (part.startsWith("*"))
      return <em key={index}>{renderPlain(part.slice(1, -1), math, `e${index}`)}</em>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (link)
      return (
        <a key={index} href={link[2]} target="_blank" rel="noreferrer">
          {renderPlain(link[1], math, `a${index}`)}
        </a>
      );
    return part;
  });
}

export function MarkdownPreview({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let code: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length)
      blocks.push(<p key={`p-${blocks.length}`}>{renderInline(paragraph.join(" "))}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (list.length)
      blocks.push(
        <ul key={`ul-${blocks.length}`}>
          {list.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
    list = [];
  };

  lines.forEach((line, index) => {
    if (line.trimStart().startsWith("```")) {
      flushParagraph();
      flushList();
      if (code) {
        blocks.push(
          <pre key={`code-${index}`}>
            <code>{code.join("\n")}</code>
          </pre>,
        );
        code = null;
      } else code = [];
      return;
    }
    if (code) {
      code.push(line);
      return;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const content = renderInline(heading[2]);
      const key = `h-${index}`;
      if (heading[1].length === 1) blocks.push(<h2 key={key}>{content}</h2>);
      else if (heading[1].length === 2) blocks.push(<h3 key={key}>{content}</h3>);
      else blocks.push(<h4 key={key}>{content}</h4>);
      return;
    }
    const item = line.match(/^\s*[-*+]\s+(.+)$/);
    if (item) {
      flushParagraph();
      list.push(item[1]);
      return;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      return;
    }
    flushList();
    paragraph.push(line.trim());
  });
  flushParagraph();
  flushList();
  const remainingCode = code as string[] | null;
  if (remainingCode)
    blocks.push(
      <pre key="code-final">
        <code>{remainingCode.join("\n")}</code>
      </pre>,
    );

  return source.trim() ? (
    <div className="markdown-preview">{blocks}</div>
  ) : (
    <p className="admin-empty-copy">Markdown preview will appear here.</p>
  );
}
