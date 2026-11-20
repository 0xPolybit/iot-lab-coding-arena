import assert from "node:assert/strict";
import test from "node:test";
import { maskMath, renderMathHtml, splitMasked } from "./mathText.ts";

test("dollar, double-dollar, and bracket delimiters mark math", () => {
  assert.deepEqual(maskMath("Use $n \\le 10^4$ values.").math, [
    { tex: "n \\le 10^4", display: false },
  ]);
  assert.deepEqual(maskMath("$$\\sum_{i=1}^n i$$").math, [
    { tex: "\\sum_{i=1}^n i", display: true },
  ]);
  assert.deepEqual(maskMath("\\(a + b\\) and \\[c^2\\]").math, [
    { tex: "a + b", display: false },
    { tex: "c^2", display: true },
  ]);
});

test("prices and escaped dollar signs stay plain text", () => {
  for (const source of ["It costs $5 and $10.", "Pay \\$5 or \\$10", "$ 5 and 6 $"]) {
    const masked = maskMath(source);
    assert.deepEqual(masked.math, []);
    assert.equal(masked.text, source);
  }
});

test("code spans keep dollar signs literal and do not hide later math", () => {
  const masked = maskMath("Use `$x$` here and $y$.");
  assert.deepEqual(masked.math, [{ tex: "y", display: false }]);
  assert.equal(masked.text, "Use `$x$` here and 0.");
});

test("link targets are not treated as math", () => {
  const link = "[plot](https://example.com/$1$/chart)";
  assert.deepEqual(maskMath(link), { text: link, math: [] });
});

test("an asterisk outside a formula cannot pair with one inside it", () => {
  const masked = maskMath("*a $b*c$ d*");
  assert.deepEqual(masked.math, [{ tex: "b*c", display: false }]);
  assert.equal(masked.text, "*a 0 d*");
  assert.deepEqual(splitMasked(masked.text), ["*a ", 0, " d*"]);
});

test("marker characters typed into a statement are dropped", () => {
  assert.equal(maskMath("a0b").text, "a0b");
});

test("math renders through KaTeX markup in both modes", () => {
  assert.match(renderMathHtml({ tex: "n \\le 10^4", display: false }), /class="katex"/);
  assert.match(renderMathHtml({ tex: "\\sum_{i=1}^n i", display: true }), /katex-display/);
});

test("invalid TeX shows as an error and markup in math never becomes elements", () => {
  assert.match(renderMathHtml({ tex: "\\frac{", display: false }), /katex-error/);
  const hostile = renderMathHtml({
    tex: "</span><img src=x onerror=alert(1)>",
    display: false,
  });
  assert.equal(hostile.includes("<img"), false);
  assert.equal(hostile.includes("<script"), false);
});
