import { useState } from "react";
import { MarkdownPreview } from "../../components/MarkdownPreview";

export function MarkdownEditor({
  id,
  value,
  onChange,
  rows = 12,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  return (
    <div className="markdown-editor">
      <div className="markdown-toolbar" role="tablist" aria-label="Problem statement mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "edit"}
          onClick={() => setMode("edit")}
        >
          Markdown
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "preview"}
          onClick={() => setMode("preview")}
        >
          Preview
        </button>
        <span>Headings · lists · code · links</span>
      </div>
      {mode === "edit" ? (
        <label className="markdown-input-label" htmlFor={id}>
          <span className="sr-only">Problem statement in Markdown</span>
          <textarea
            id={id}
            rows={rows}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="# Problem\n\nDescribe the task and expected behavior…"
          />
        </label>
      ) : (
        <div className="markdown-preview-frame">
          <MarkdownPreview source={value} />
        </div>
      )}
    </div>
  );
}
