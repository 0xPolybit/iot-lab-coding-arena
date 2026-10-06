import { useState } from "react";
import { Check, CircleAlert, Clock3, Square, Terminal, X } from "lucide-react";
import type { JudgeResponse, RunResponse } from "../../types/native";

type ExecutionResult =
  { kind: "run"; value: RunResponse } | { kind: "judge"; value: JudgeResponse } | null;

export function ExecutionPanel({
  result,
  stdin,
  onStdinChange,
  running,
  onCancel,
  hasCases,
  error,
}: {
  result: ExecutionResult;
  stdin: string;
  onStdinChange: (value: string) => void;
  running: boolean;
  onCancel?: () => void;
  hasCases: boolean;
  error: string | null;
}) {
  const [tab, setTab] = useState<"output" | "input">("output");
  const runResult = result?.kind === "run" ? result.value : null;
  const judgeResult = result?.kind === "judge" ? result.value : null;
  const currentStatus = judgeResult?.status ?? runResult?.status;
  const accepted = currentStatus === "accepted" || currentStatus === "SUCCESS";

  return (
    <section className="execution-panel" aria-label="Program input and results">
      <div className="execution-tabs" role="tablist" aria-label="Execution panel">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "output"}
          className={tab === "output" ? "execution-tab active" : "execution-tab"}
          onClick={() => setTab("output")}
        >
          <Terminal size={14} /> Results
          {currentStatus && <span className={`tab-result-dot${accepted ? " pass" : " fail"}`} />}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "input"}
          className={tab === "input" ? "execution-tab active" : "execution-tab"}
          onClick={() => setTab("input")}
        >
          Standard input
        </button>
        <div className="execution-panel-tools">
          {running && (
            <span className="running-label">
              <span className="context-signal" /> Running locally
            </span>
          )}
          {running && onCancel && (
            <button type="button" className="execution-tab" onClick={onCancel}>
              <Square size={12} /> Stop
            </button>
          )}
          {judgeResult && (
            <span className="mono-small">
              {judgeResult.passedCount}/{judgeResult.totalCount} passed
            </span>
          )}
          {runResult && (
            <span className="mono-small">
              <Clock3 size={12} /> {runResult.runtimeMs} ms
            </span>
          )}
        </div>
      </div>

      {tab === "input" ? (
        <div className="stdin-area" role="tabpanel">
          <label htmlFor="program-stdin">Input passed to the program</label>
          <textarea
            id="program-stdin"
            value={stdin}
            onChange={(event) => onStdinChange(event.target.value)}
            placeholder="Type input here"
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="execution-output" role="tabpanel" aria-live="polite">
          {running ? (
            <div className="output-pending">
              <span className="context-signal" /> Preparing local run…
            </div>
          ) : error ? (
            <div className="output-message output-error">
              <CircleAlert size={15} />
              <span>{error}</span>
            </div>
          ) : !result ? (
            <div className="output-placeholder">
              <Terminal size={16} />
              <span>Run your solution to inspect the local result.</span>
            </div>
          ) : result.kind === "judge" ? (
            <div className="judge-results">
              <div
                className={`judge-summary${result.value.status === "accepted" ? " accepted" : " rejected"}`}
              >
                {result.value.status === "accepted" ? (
                  <Check size={15} />
                ) : (
                  <CircleAlert size={15} />
                )}
                <strong>{result.value.status.toLowerCase().replaceAll("_", " ")}</strong>
                <span>
                  {result.value.passedCount} of {result.value.totalCount} sample cases passed
                </span>
              </div>
              {result.value.message && (
                <pre className="output-pre error-pre">{result.value.message}</pre>
              )}
              <div className="case-result-list">
                {result.value.cases.map((item, index) => (
                  <div className="case-result-row" key={`${index}-${item.durationMs}`}>
                    <span className={`case-result-icon${item.passed ? " pass" : " fail"}`}>
                      {item.passed ? <Check size={12} /> : <X size={12} />}
                    </span>
                    <span>Sample {String(index + 1).padStart(2, "0")}</span>
                    <span className="mono-small">{item.durationMs} ms</span>
                    {!item.passed && item.stderr && (
                      <pre className="case-result-error">{item.stderr}</pre>
                    )}
                  </div>
                ))}
                {hasCases && result.value.cases.length === 0 && (
                  <div className="output-placeholder">No sample result was returned.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="run-results">
              <div className={`judge-summary${result.value.success ? " accepted" : " rejected"}`}>
                {result.value.success ? <Check size={15} /> : <CircleAlert size={15} />}
                <strong>{result.value.status.toLowerCase().replaceAll("_", " ")}</strong>
                {result.value.exitCode !== null && <span>exit {result.value.exitCode}</span>}
              </div>
              {result.value.compileOutput && (
                <pre className="output-pre">{result.value.compileOutput}</pre>
              )}
              {result.value.message && <p className="run-message">{result.value.message}</p>}
              {result.value.stdout && <pre className="output-pre">{result.value.stdout}</pre>}
              {result.value.stderr && (
                <pre className="output-pre error-pre">{result.value.stderr}</pre>
              )}
              {!result.value.stdout &&
                !result.value.stderr &&
                !result.value.compileOutput &&
                !result.value.message && (
                  <div className="output-placeholder">Program finished with no output.</div>
                )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
