import { useState } from "react";
import {
  CheckIcon,
  CircleIcon,
  CircleNotchIcon,
  TimerIcon,
  WarningCircleIcon,
  XCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Button } from "../../components/ui/Button";
import { formatParameters } from "../../lib/problemText";
import type { FunctionSignature, QuestionExample } from "../../types/models";
import type { CaseResult, JudgeResponse } from "../../types/native";

type ExecutionResult = {
  kind: "judge";
  scope: "samples" | "submission";
  sampleCount: number;
  value: JudgeResponse;
  runId: string;
} | null;

function formatStatus(status: string): string {
  const words = status.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function VerdictIcon({ status, size }: { status: JudgeResponse["status"]; size: number }) {
  if (status === "ACCEPTED") return <CheckIcon size={size} aria-hidden="true" />;
  if (status === "WRONG_ANSWER") return <XCircleIcon size={size} aria-hidden="true" />;
  if (status === "TIME_LIMIT_EXCEEDED") return <TimerIcon size={size} aria-hidden="true" />;
  return <WarningCircleIcon size={size} aria-hidden="true" />;
}

function Reading({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <h3>{label}</h3>
      <pre>{value || "(empty)"}</pre>
    </div>
  );
}

/** One row per case on the left, the chosen case on the right. `null` is a case still running. */
function CaseResults({
  cases,
  sampleCount,
  samples,
  functionSignature,
}: {
  cases: (CaseResult | null)[];
  sampleCount: number;
  samples: QuestionExample[];
  functionSignature?: FunctionSignature;
}) {
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      cases.findIndex((item) => item && !item.passed),
    ),
  );
  const current = cases[selected];
  const sample = selected < sampleCount ? samples[selected] : undefined;

  return (
    <div className="ws-cases">
      <ul aria-label="Cases">
        {cases.map((item, index) => (
          <li key={index}>
            <button
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              {item === null ? (
                <CircleIcon size={14} role="img" aria-label="Running" />
              ) : item.passed ? (
                <CheckIcon size={14} role="img" aria-label="Passed" />
              ) : (
                <XIcon size={14} weight="bold" role="img" aria-label="Failed" />
              )}
              <span>
                {index < sampleCount ? `Example ${index + 1}` : `Judge ${index - sampleCount + 1}`}
              </span>
              {item && <span className="ws-case-time">{item.durationMs} ms</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="ws-case-detail">
        {current && !current.passed && !(sample && current.status === "WRONG_ANSWER") && (
          <p>{formatStatus(current.status)}</p>
        )}
        {sample ? (
          <div className="ws-readings">
            <Reading label="Input" value={formatParameters(sample.input, functionSignature)} />
            <Reading label="Expected" value={sample.expectedOutput} />
            {current && <Reading label="Your output" value={current.stdout} />}
          </div>
        ) : (
          <p className="ws-case-hidden">Judge case values are hidden.</p>
        )}
        {sample && current?.stderr && <Reading label="Error output" value={current.stderr} />}
      </div>
    </div>
  );
}

export function ExecutionPanel({
  result,
  running,
  executionMode,
  onCancel,
  onClose,
  samples,
  functionSignature,
  points,
  error,
}: {
  result: ExecutionResult;
  running: boolean;
  executionMode: "run" | "submit" | null;
  onCancel?: () => void;
  onClose: () => void;
  samples: QuestionExample[];
  functionSignature?: FunctionSignature;
  points: number;
  error: string | null;
}) {
  const judgeResult = running ? null : (result?.value ?? null);
  const cases: (CaseResult | null)[] = running
    ? samples.map(() => null)
    : (judgeResult?.cases ?? []);

  return (
    <section className="ws-panel ws-results" aria-label="Results">
      <header>
        <div className="ws-verdict" role="status">
          {running ? (
            <>
              <CircleNotchIcon size={16} className="ws-spinner" aria-hidden="true" />
              <strong>{executionMode === "run" ? "Running examples" : "Running all cases"}</strong>
            </>
          ) : judgeResult && result ? (
            <>
              <span className={judgeResult.status === "ACCEPTED" ? "ws-accepted" : undefined}>
                <VerdictIcon status={judgeResult.status} size={16} />
              </span>
              <strong>{formatStatus(judgeResult.status)}</strong>
              {judgeResult.cases.length > 0 && (
                <span>
                  {judgeResult.passedCount} of {judgeResult.totalCount} cases passed
                </span>
              )}
              {result.scope === "submission" && judgeResult.totalCount > 0 && (
                <span>
                  {Math.floor((points * judgeResult.passedCount) / judgeResult.totalCount)} of{" "}
                  {points} points
                </span>
              )}
            </>
          ) : (
            <>
              <WarningCircleIcon size={16} aria-hidden="true" />
              <strong>Something went wrong</strong>
            </>
          )}
        </div>
        {cases.length > 0 && judgeResult && (
          <span className="ws-runtime">{judgeResult.runtimeMs} ms</span>
        )}
        {running ? (
          onCancel && (
            <Button size="sm" onClick={onCancel}>
              Stop
            </Button>
          )
        ) : (
          <Button
            variant="ghost"
            size="iconSm"
            aria-label="Hide results"
            title="Hide results"
            onClick={onClose}
          >
            <XIcon size={16} aria-hidden="true" />
          </Button>
        )}
      </header>
      <div className="ws-results-body">
        {!running && error && (
          <p className="ws-run-error" role="alert">
            {error}
          </p>
        )}
        {judgeResult?.compileOutput && <pre>{judgeResult.compileOutput}</pre>}
        {judgeResult?.message && <pre>{judgeResult.message}</pre>}
        {judgeResult?.status === "CANCELLED" && <p>Stopped before every case finished.</p>}
        {cases.length > 0 && (
          <CaseResults
            key={running ? "running" : result?.runId}
            cases={cases}
            sampleCount={running ? samples.length : (result?.sampleCount ?? 0)}
            samples={samples}
            functionSignature={functionSignature}
          />
        )}
      </div>
    </section>
  );
}
