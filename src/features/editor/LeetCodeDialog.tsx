import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Check, Copy, ExternalLink, X } from "lucide-react";
import { Button } from "../../components/ui/Button";

type CopyState = "idle" | "copied" | "error";

function copyWithTextarea(code: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = code;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    textarea.remove();
  }
  return copied;
}

async function copyCode(code: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(code);
      return;
    } catch {
      // Fall back to a hidden textarea when the clipboard API rejects the write.
    }
  }
  if (!copyWithTextarea(code)) throw new Error("The clipboard is not available.");
}

export function LeetCodeDialog({
  slug,
  title,
  sourceCode,
  onClose,
}: {
  slug: string;
  title: string;
  sourceCode: string;
  onClose: () => void;
}) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const copyResetRef = useRef<number | null>(null);
  const url = `https://leetcode.com/problems/${encodeURIComponent(slug)}`;

  useEffect(() => {
    copyButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    return () => {
      if (copyResetRef.current !== null) window.clearTimeout(copyResetRef.current);
    };
  }, []);

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable.item(0);
    const last = focusable.item(focusable.length - 1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function handleCopy() {
    if (copyResetRef.current !== null) window.clearTimeout(copyResetRef.current);
    setOpenError(null);
    try {
      await copyCode(sourceCode);
      setCopyState("copied");
      setCopyMessage("Code copied");
      copyResetRef.current = window.setTimeout(() => {
        setCopyState("idle");
        setCopyMessage(null);
      }, 2400);
    } catch {
      setCopyState("error");
      setCopyMessage("Could not copy code. Close this dialog and copy from the editor.");
    }
  }

  async function handleOpen() {
    setOpenError(null);
    try {
      if (isTauri()) {
        await openUrl(url);
        return;
      }
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        setOpenError("Your browser blocked the new tab. Allow pop-ups and try again.");
      }
    } catch (error) {
      setOpenError(
        error instanceof Error
          ? `Could not open LeetCode: ${error.message}`
          : "Could not open LeetCode in your browser.",
      );
    }
  }

  return (
    <div className="leetcode-dialog-backdrop">
      <section
        className="leetcode-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leetcode-dialog-title"
        aria-describedby="leetcode-dialog-description"
        onKeyDown={handleDialogKeyDown}
      >
        <div className="leetcode-dialog-mark" aria-hidden="true">
          <ExternalLink size={18} />
        </div>
        <div className="leetcode-dialog-copy">
          <h2 id="leetcode-dialog-title">Also on LeetCode</h2>
          <p id="leetcode-dialog-description">This problem is also on LeetCode.</p>
          <p className="leetcode-dialog-meta">
            <span>{title}</span>
            <span>leetcode.com/problems/{slug}</span>
          </p>
        </div>
        <Button
          className="leetcode-dialog-close"
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Close"
          title="Close"
          onClick={onClose}
        >
          <X size={15} aria-hidden="true" />
        </Button>
        <div className="leetcode-dialog-actions">
          <span
            className={`leetcode-dialog-feedback${copyState === "error" ? " is-error" : ""}`}
            role={copyState === "error" ? "alert" : "status"}
            aria-live={copyState === "error" ? "assertive" : "polite"}
          >
            {copyMessage}
          </span>
          <Button
            ref={copyButtonRef}
            type="button"
            variant="secondary"
            onClick={() => void handleCopy()}
          >
            {copyState === "copied" ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}
            Copy code
          </Button>
          <Button type="button" variant="primary" onClick={() => void handleOpen()}>
            <ExternalLink size={15} aria-hidden="true" />
            Open on LeetCode
          </Button>
        </div>
        {openError && (
          <p className="leetcode-dialog-error" role="alert">
            {openError}
          </p>
        )}
      </section>
    </div>
  );
}
