import type { FunctionSignature } from "../types/models";

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";
// Every bundled problem repeats this paragraph; the editor beside it already says as much.
const harnessNote =
  "Implement the requested function in the solution editor. Inputs are passed as function parameters and the returned value is checked against the test cases.";

export function statementText(description: string): string {
  return description.replace(harnessNote, "").trim();
}

/** "0 <= n <= 10^5" reads as "0 ≤ n ≤ 10⁵". */
export function formatConstraint(constraint: string): string {
  return constraint
    .replace(/\^(\d+)/g, (_, digits: string) =>
      [...digits].map((digit) => superscripts[Number(digit)]).join(""),
    )
    .replaceAll("<=", "≤")
    .replaceAll(">=", "≥");
}

export function formatParameters(input: string, signature?: FunctionSignature): string {
  if (!signature) return input;
  try {
    const values = signature.mode === "raw" ? [input] : JSON.parse(input);
    if (!Array.isArray(values)) return input;
    return signature.parameters
      .map((parameter, index) => `${parameter.name} = ${JSON.stringify(values[index])}`)
      .join("\n");
  } catch {
    return input;
  }
}
