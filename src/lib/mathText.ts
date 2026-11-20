import katex from "katex";

export type MathSpan = {
  tex: string;
  display: boolean;
};

export type MaskedText = {
  /** The text with each math span replaced by a marker that gives its index in `math`. */
  text: string;
  math: MathSpan[];
};

// Private-use characters do not occur in statements, so they can mark where a math span sat.
const markerStart = "";
const markerEnd = "";
const markerPattern = /(\d+)/;
const linkTargetPattern = /\]\(https?:\/\/[^)]+\)/y;

function isSpace(char: string | undefined): boolean {
  return char === undefined || /\s/.test(char);
}

// Pandoc's rule for a single dollar sign: the opening dollar touches a character that is not a
// space, and the closing dollar follows one and is not followed by a digit. That keeps prices such
// as "$5 and $10" as plain text.
function findInlineMathEnd(text: string, open: number): number {
  if (isSpace(text[open + 1]) || text[open + 1] === "$") return -1;
  for (let index = open + 2; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\\") {
      index += 1;
    } else if (char === "$" && !isSpace(text[index - 1]) && !/\d/.test(text[index + 1] ?? "")) {
      return index;
    }
  }
  return -1;
}

/**
 * Replaces each math span with a marker. Code spans and link targets are copied exactly as they
 * are, so a dollar sign inside them stays literal. Once math is masked, the markdown pass cannot
 * change what is inside a formula, such as an asterisk that would otherwise start emphasis.
 */
export function maskMath(source: string): MaskedText {
  const text = source.replace(/[]/g, "");
  const math: MathSpan[] = [];
  let masked = "";
  let index = 0;

  const addMath = (tex: string, display: boolean, end: number) => {
    masked += `${markerStart}${math.length}${markerEnd}`;
    math.push({ tex: tex.trim(), display });
    index = end;
  };

  while (index < text.length) {
    const char = text[index];
    const pair = text.slice(index, index + 2);
    if (pair === "\\$" || pair === "\\\\") {
      // An escaped dollar sign is plain text, so it can neither open nor close math.
      masked += pair;
      index += 2;
      continue;
    }
    if (pair === "\\(" || pair === "\\[") {
      const close = text.indexOf(pair === "\\(" ? "\\)" : "\\]", index + 2);
      if (close > index + 2) {
        addMath(text.slice(index + 2, close), pair === "\\[", close + 2);
        continue;
      }
    } else if (pair === "$$") {
      const close = text.indexOf("$$", index + 2);
      if (close > index + 2) {
        addMath(text.slice(index + 2, close), true, close + 2);
        continue;
      }
    } else if (char === "$") {
      const close = findInlineMathEnd(text, index);
      if (close > index) {
        addMath(text.slice(index + 1, close), false, close + 1);
        continue;
      }
    } else if (char === "`") {
      const close = text.indexOf("`", index + 1);
      if (close > index + 1) {
        masked += text.slice(index, close + 1);
        index = close + 1;
        continue;
      }
    } else if (char === "]") {
      linkTargetPattern.lastIndex = index;
      const link = linkTargetPattern.exec(text);
      if (link) {
        masked += link[0];
        index += link[0].length;
        continue;
      }
    }
    masked += char;
    index += 1;
  }
  return { text: masked, math };
}

/** Splits masked text into plain strings and the math indexes that sit between them. */
export function splitMasked(text: string): (string | number)[] {
  return text.split(markerPattern).map((part, index) => (index % 2 === 1 ? Number(part) : part));
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** KaTeX markup for one span. Invalid TeX renders as red source text instead of throwing. */
export function renderMathHtml({ tex, display }: MathSpan): string {
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
    });
  } catch {
    return escapeHtml(tex);
  }
}
