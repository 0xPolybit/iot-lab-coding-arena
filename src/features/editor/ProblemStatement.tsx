import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowSquareOutIcon, CaretRightIcon } from "@phosphor-icons/react";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useToast } from "../../components/toastContext";
import { formatConstraint, formatParameters, statementText } from "../../lib/problemText";
import type { Question } from "../../types/models";

export function ProblemStatement({ question }: { question: Question }) {
  const { pushToast } = useToast();
  const leetCodeUrl = `https://leetcode.com/problems/${encodeURIComponent(question.slug)}`;
  const formats = [
    { label: "Input", source: question.inputFormat },
    { label: "Output", source: question.outputFormat },
  ].filter((format) => format.source);

  return (
    <div className="ws-statement">
      <MarkdownPreview source={statementText(question.description)} />
      <a
        className="ws-statement-link"
        href={leetCodeUrl}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => {
          if (!isTauri()) return;
          event.preventDefault();
          void openUrl(leetCodeUrl).catch(() =>
            pushToast({
              title: "Could not open LeetCode",
              message: "Check that a default browser is set, then try again.",
              tone: "error",
            }),
          );
        }}
      >
        Read on LeetCode
        <ArrowSquareOutIcon size={14} aria-hidden="true" />
      </a>

      {question.examples.map((example, index) => (
        <section key={`example-${index}`}>
          <h2>{question.examples.length === 1 ? "Example" : `Example ${index + 1}`}</h2>
          <dl className="ws-example">
            <dt>Input</dt>
            <dd>{formatParameters(example.input, question.functionSignature) || "(empty)"}</dd>
            <dt>Output</dt>
            <dd>{example.expectedOutput || "(empty)"}</dd>
          </dl>
          {example.explanation && <p>{example.explanation}</p>}
        </section>
      ))}

      {question.constraints.length > 0 && (
        <section>
          <h2>Constraints</h2>
          <ul>
            {question.constraints.map((constraint, index) => (
              <li key={`${index}-${constraint}`}>{formatConstraint(constraint)}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="ws-disclosures">
        {formats.length > 0 && (
          // With a function signature this only repeats how the harness calls the code.
          <details open={!question.functionSignature}>
            <summary>
              <CaretRightIcon size={14} aria-hidden="true" />
              Input and output format
            </summary>
            {formats.map((format) => (
              <div key={format.label}>
                <h3>{format.label}</h3>
                <MarkdownPreview source={format.source} />
              </div>
            ))}
          </details>
        )}
        {question.topics.length > 0 && (
          <details>
            <summary>
              <CaretRightIcon size={14} aria-hidden="true" />
              Topics
            </summary>
            <p>{question.topics.join(", ")}</p>
          </details>
        )}
      </div>
    </div>
  );
}
