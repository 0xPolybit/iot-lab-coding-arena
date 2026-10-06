import { useEffect, useState } from "react";
import { Check, CircleAlert, Clock3, Terminal, X } from "lucide-react";
import type { QuestionExample } from "../../types/models";
import type { JudgeResponse, RunResponse } from "../../types/native";

type ExecutionResult =
  { kind: "run"; value: RunResponse } | { kind: "judge"; value: JudgeResponse } | null;

type ExecutionTab = "cases" | "results" | "console" | "compile";

export function ExecutionPanel({
  result,
  stdin,
  onStdinChange,
  running,
  onCancel,
  samples,
  selectedSample,
  onSelectSample,
  error,
}: {
  result: ExecutionResult;
  stdin: string;
  onStdinChange: (value: string) => void;
  running: boolean;
  onCancel?: () => void;
  samples: QuestionExample[];
  selectedSample: number | null;
  onSelectSample: (index: number) => void;
  error: string | null;
}) {
  const [tab, setTab] = useState<ExecutionTab>("cases");
  const runResult = result?.kind === "run" ? result.value : null;
  const judgeResult = result?.kind === "judge" ? result.value : null;
  const status = judgeResult?.status ?? runResult?.status;
  const passed = status === "accepted" || status === "SUCCESS";

  useEffect(() => {
    if (judgeResult) setTab("results");
    else if (runResult?.status === "COMPILE_ERROR") setTab("compile");
    else if (runResult) setTab("console");
    else if (error) setTab("compile");
  }, [error, judgeResult, runResult]);

  const tabs: { id: ExecutionTab; label: string }[] = [
    { id: "cases", label: "Test Cases" },
    { id: "results", label: "Test Results" },
    { id: "console", label: "Console" },
    { id: "compile", label: "Compile Output" },
  ];

  return (
    <section className="execution-panel" aria-label="Test cases and execution output">
      <div className="execution-tabs" role="tablist" aria-label="Execution output">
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
            {item.id === "results" && status && (
              <span className={`tab-result-dot${passed ? " pass" : " fail"}`} />
            )}
          </button>
        ))}
        <div className="execution-panel-tools">
          {running && (
            <span className="running-label" role="status">
              <span className="context-signal" /> Running locally
            </span>
          )}
          {running && onCancel && (
            <button type="button" className="execution-stop" onClick={onCancel}>
              Stop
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

      <div
        className="execution-output"
        role="tabpanel"
        id="execution-tab-panel"
        aria-labelledby={`execution-tab-${tab}`}
        aria-live="polite"
      >
        {tab === "cases" && (
          <div className="test-cases-view">
            <div className="test-case-list" aria-label="Published sample cases">
              {samples.length === 0 ? (
                <p className="output-placeholder">No public sample cases are configured.</p>
              ) : (
                samples.map((sample, index) => (
                  <button
                    className={`test-case-option${selectedSample === index ? " selected" : ""}`}
                    type="button"
                    key={`${index}-${sample.input.slice(0, 24)}`}
                    aria-pressed={selectedSample === index}
                    onClick={() => onSelectSample(index)}
                  >
                    <span>Sample {String(index + 1).padStart(2, "0")}</span>
                    <code>{sample.input.trim() || "Empty input"}</code>
                    <span className="test-case-check">
                      {selectedSample === index ? "Selected" : "Use"}
                    </span>
                  </button>
                ))
              )}
            </div>
            <label className="test-input-editor" htmlFor="program-stdin">
              <span>Input for Run</span>
              <textarea
                id="program-stdin"
                value={stdin}
                onChange={(event) => onStdinChange(event.target.value)}
                placeholder="Choose a sample or enter custom input"
                spellCheck={false}
              />
            </label>
          </div>
        )}

        {tab === "results" && (
          <div className="judge-results">
            {running ? (
              <div className="output-pending">
                <span className="context-signal" /> Checking visible sample cases…
              </div>
            ) : judgeResult ? (
              <>
                <div
                  className={`judge-summary${judgeResult.status === "accepted" ? " accepted" : " rejected"}`}
                >
                  {judgeResult.status === "accepted" ? (
                    <Check size={15} />
                  ) : (
                    <CircleAlert size={15} />
                  )}
                  <strong>{judgeResult.status.replaceAll("_", " ")}</strong>
                  <span>
                    {judgeResult.passedCount} of {judgeResult.totalCount} sample cases passed
                  </span>
                </div>
                {judgeResult.message && (
                  <pre className="output-pre error-pre">{judgeResult.message}</pre>
                )}
                <div className="case-result-list">
                  {judgeResult.cases.map((item, index) => (
                    <div className="case-result-row" key={`${index}-${item.durationMs}`}>
                      <span className={`case-result-icon${item.passed ? " pass" : " fail"}`}>
                        {item.passed ? <Check size={12} /> : <X size={12} />}
                      </span>
                      <span>Sample {String(index + 1).padStart(2, "0")}</span>
                      <span className="mono-small">{item.durationMs} ms</span>
                      {!item.passed && (
                        <pre className="case-result-error">
                          {item.stdout || "No output returned"}
                        </pre>
                      )}
                      {!item.passed && item.stderr && (
                        <pre className="case-result-error">{item.stderr}</pre>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : runResult ? (
              <div className="output-placeholder">
                Run completed with status {runResult.status.toLowerCase().replaceAll("_", " ")}.
                Submit to compare against the published sample cases.
              </div>
            ) : (
              <div className="output-placeholder">
                Submit to see the result for each sample case.
              </div>
            )}
          </div>
        )}

        {tab === "console" && (
          <div className="console-output">
            {running ? (
              <div className="output-pending">
                <span className="context-signal" /> Preparing the local run…
              </div>
            ) : result ? (
              <>
                <div className={`judge-summary${passed ? " accepted" : " rejected"}`}>
                  {passed ? <Check size={15} /> : <CircleAlert size={15} />}
                  <strong>{status?.toLowerCase().replaceAll("_", " ")}</strong>
                  {runResult?.exitCode !== null && runResult?.exitCode !== undefined && (
                    <span>exit {runResult.exitCode}</span>
                  )}
                </div>
                {runResult?.stdout && <pre className="output-pre">{runResult.stdout}</pre>}
                {runResult?.message && (
                  <pre className="output-pre error-pre">{runResult.message}</pre>
                )}
                {judgeResult?.cases.map((item, index) => (
                  <pre className="output-pre" key={`${index}-${item.durationMs}`}>
                    Sample {index + 1}
                    {item.stdout ? `\n${item.stdout}` : " · no output"}
                  </pre>
                ))}
                {result.kind === "run" && result.value.stderr && (
                  <pre className="output-pre error-pre">{result.value.stderr}</pre>
                )}
                {judgeResult?.cases.some((item) => item.stderr) &&
                  judgeResult.cases.map(
                    (item, index) =>
                      item.stderr && (
                        <pre className="output-pre error-pre" key={`${index}-stderr`}>
                          Sample {index + 1} stderr{"\n"}
                          {item.stderr}
                        </pre>
                      ),
                  )}
                {!runResult?.stdout && !runResult?.stderr && !judgeResult?.cases.length && (
                  <div className="output-placeholder">
                    <Terminal size={15} /> Program finished with no output.
                  </div>
                )}
              </>
            ) : (
              <div className="output-placeholder">
                <Terminal size={15} /> Run your solution to inspect stdout and stderr.
              </div>
            )}
          </div>
        )}

        {tab === "compile" && (
          <div className="compile-output">
            {running ? (
              <div className="output-pending">
                <span className="context-signal" /> Compiling with the local toolchain…
              </div>
            ) : runResult?.compileOutput ? (
              <pre className="output-pre error-pre">{runResult.compileOutput}</pre>
            ) : runResult?.message ? (
              <pre className="output-pre error-pre">{runResult.message}</pre>
            ) : error ? (
              <pre className="output-pre error-pre">{error}</pre>
            ) : (
              <div className="output-placeholder">Compiler diagnostics will appear here.</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
