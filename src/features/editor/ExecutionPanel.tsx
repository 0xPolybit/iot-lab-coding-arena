import { useEffect, useState } from "react";
import { Check, CircleAlert, CircleX, Clock3, Timer, X } from "lucide-react";
import type { FunctionSignature, QuestionExample } from "../../types/models";
import type { JudgeResponse } from "../../types/native";

type ExecutionResult = {
  kind: "judge";
  scope: "samples" | "submission";
  sampleCount: number;
  value: JudgeResponse;
} | null;

type ExecutionTab = "cases" | "results";

function formatStatus(status: string): string {
  return status.toLowerCase().replaceAll("_", " ");
}

function VerdictIcon({ status, size }: { status: JudgeResponse["status"]; size: number }) {
  if (status === "ACCEPTED") return <Check size={size} />;
  if (status === "WRONG_ANSWER") return <CircleX size={size} />;
  if (status === "TIME_LIMIT_EXCEEDED") return <Timer size={size} />;
  return <CircleAlert size={size} />;
}

function formatParameters(input: string, signature?: FunctionSignature): string {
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

export function ExecutionPanel({
  result,
  running,
  executionMode,
  onCancel,
  samples,
  functionSignature,
  points,
  error,
}: {
  result: ExecutionResult;
  running: boolean;
  executionMode: "run" | "submit" | null;
  onCancel?: () => void;
  samples: QuestionExample[];
  functionSignature?: FunctionSignature;
  points: number;
  error: string | null;
}) {
  const [tab, setTab] = useState<ExecutionTab>("cases");
  const judgeResult = result?.value ?? null;
  const status = judgeResult?.status;
  const passed = status === "ACCEPTED";
  const partial =
    status === "WRONG_ANSWER" &&
    judgeResult !== null &&
    judgeResult.passedCount > 0 &&
    judgeResult.passedCount < judgeResult.totalCount;
  const score =
    judgeResult && judgeResult.totalCount > 0
      ? Math.floor((points * judgeResult.passedCount) / judgeResult.totalCount)
      : 0;

  useEffect(() => {
    if (running || result || error) setTab("results");
  }, [error, result, running]);

  const tabs: { id: ExecutionTab; label: string }[] = [
    { id: "cases", label: "Test Cases" },
    { id: "results", label: "Test Results" },
  ];

  return (
    <section className="execution-panel" aria-label="Test cases and results">
      <div className="execution-tabs" role="tablist" aria-label="Test workspace">
        {tabs.map((item) => (
          <button
            type="button"
            role="tab"
            id={`execution-tab-${item.id}`}
            aria-controls="execution-tab-panel"
            aria-selected={tab === item.id}
            className={`execution-tab${tab === item.id ? " active" : ""}`}
            key={item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            {item.id === "results" &&
              status &&
              (passed ? (
                <Check role="img" aria-label="Accepted" size={11} />
              ) : (
                <X role="img" aria-label="Not accepted" size={11} />
              ))}
          </button>
        ))}
        <div className="execution-panel-tools">
          {running && (
            <span className="running-label" role="status">
              <span className="context-signal" />
              {executionMode === "run" ? "Running samples" : "Running all cases"}
            </span>
          )}
          {running && onCancel && (
            <button type="button" className="execution-stop" onClick={onCancel}>
              Stop
            </button>
          )}
          {judgeResult && (
            <span className="mono-small">
              <Clock3 size={12} /> {judgeResult.runtimeMs} ms
            </span>
          )}
        </div>
      </div>

      <div
        className="execution-output"
        role="tabpanel"
        id="execution-tab-panel"
        aria-labelledby={`execution-tab-${tab}`}
        aria-live="polite"
      >
        {tab === "cases" && (
          <div className="test-case-list" aria-label="Published sample cases">
            {samples.length === 0 ? (
              <p className="output-placeholder">No public sample cases are configured.</p>
            ) : (
              samples.map((sample, index) => (
                <article className="test-case-card" key={`sample-${index}`}>
                  <h3>Sample {String(index + 1).padStart(2, "0")}</h3>
                  <div className="test-case-io">
                    <div>
                      <span>Input</span>
                      <pre>{formatParameters(sample.input, functionSignature) || "(empty)"}</pre>
                    </div>
                    <div>
                      <span>Expected output</span>
                      <pre>{sample.expectedOutput || "(empty)"}</pre>
                    </div>
                  </div>
                  {sample.explanation && <p>{sample.explanation}</p>}
                </article>
              ))
            )}
          </div>
        )}

        {tab === "results" && (
          <div className="judge-results">
            {running ? (
              <div className="output-pending" role="status">
                <span className="context-signal" />
                {executionMode === "run"
                  ? "Compiling and checking every sample case…"
                  : "Compiling and checking every test case…"}
              </div>
            ) : error ? (
              <pre className="output-pre error-pre">{error}</pre>
            ) : judgeResult && result ? (
              <>
                <div
                  className={`judge-summary${passed ? " accepted" : " rejected"}${partial ? " partial" : ""}`}
                >
                  <VerdictIcon status={judgeResult.status} size={15} />
                  <strong>{formatStatus(judgeResult.status)}</strong>
                  <span>
                    {Math.floor(
                      (judgeResult.passedCount / Math.max(1, judgeResult.totalCount)) * 100,
                    )}
                    % · {judgeResult.passedCount} of {judgeResult.totalCount} cases passed
                  </span>
                  <span>
                    {score} / {points} points
                  </span>
                </div>
                {judgeResult.compileOutput && (
                  <pre className="output-pre error-pre">{judgeResult.compileOutput}</pre>
                )}
                {judgeResult.message && (
                  <pre className="output-pre error-pre">{judgeResult.message}</pre>
                )}
                {judgeResult.cases.map((testCase, index) => {
                  const isSample = index < result.sampleCount;
                  return (
                    <article className="judge-case-result" key={`result-${index}`}>
                      <div>
                        <strong>
                          {isSample
                            ? `Sample ${index + 1}`
                            : `Judge case ${index - result.sampleCount + 1}`}
                        </strong>
                        <span className={testCase.passed ? "case-pass" : "case-fail"}>
                          {testCase.passed ? <Check size={12} /> : <X size={12} />}
                          {formatStatus(testCase.status)}
                        </span>
                        <small>{testCase.durationMs} ms</small>
                      </div>
                      {isSample && testCase.stdout && (
                        <pre className="output-pre">{testCase.stdout}</pre>
                      )}
                      {isSample && testCase.stderr && (
                        <pre className="output-pre error-pre">{testCase.stderr}</pre>
                      )}
                    </article>
                  );
                })}
                {judgeResult.status === "CANCELLED" && (
                  <p className="output-placeholder">Execution stopped before all cases finished.</p>
                )}
              </>
            ) : (
              <div className="output-placeholder">
                Run to check all sample cases, or Submit to check samples and judge cases together.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
