import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { invoke, isTauri } from "@tauri-apps/api/core";
import {
  BookOpenText,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Code2,
  FlaskConical,
  Play,
  Send,
  SquareArrowOutUpRight,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { PageHeading } from "../../components/PageHeading";
import { listPublishedWeeks, listQuestionsForWeek } from "../../firebase/questions";
import { createAttempt, updateAttempt } from "../../firebase/attempts";
import { saveLocalSubmission } from "../../firebase/submissions";
import { useCompilerAvailability } from "../../hooks/useCompilerAvailability";
import { CodeEditor } from "./CodeEditor";
import { starterCode } from "./starterCode";
import { ExecutionPanel } from "./ExecutionPanel";
import type { ProgrammingLanguage, Question, Week } from "../../types/models";
import type { JudgeResponse, RunResponse } from "../../types/native";

type ExecutionResult =
  { kind: "run"; value: RunResponse } | { kind: "judge"; value: JudgeResponse } | null;

const emptyWeeks: Week[] = [];
const emptyQuestions: Question[] = [];

function storedLanguage(): ProgrammingLanguage {
  const value = localStorage.getItem("coding-arena-language");
  return value === "cpp" || value === "python" ? value : "rust";
}

function languageLabel(language: ProgrammingLanguage): string {
  return language === "cpp" ? "C++20" : language === "python" ? "Python 3" : "Rust";
}

function selectedQuestion(questions: Question[], questionId: string | null): Question | null {
  return questions.find((question) => question.id === questionId) ?? questions[0] ?? null;
}

export function WeeklyWorkspace() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [language, setLanguage] = useState<ProgrammingLanguage>(storedLanguage);
  const [sourceCode, setSourceCode] = useState(() => starterCode(storedLanguage()));
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<ExecutionResult>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const weeksQuery = useQuery({ queryKey: ["weeks"], queryFn: listPublishedWeeks });
  const weeks = weeksQuery.data ?? emptyWeeks;
  const requestedWeekId = searchParams.get("weekId");
  const activeWeek = useMemo<Week | null>(
    () => weeks.find((week) => week.id === requestedWeekId) ?? weeks[0] ?? null,
    [weeks, requestedWeekId],
  );
  const questionsQuery = useQuery({
    queryKey: ["questions", activeWeek?.id],
    queryFn: () => listQuestionsForWeek(activeWeek!.id),
    enabled: Boolean(activeWeek?.id),
  });
  const questions = questionsQuery.data ?? emptyQuestions;
  const activeQuestion = selectedQuestion(questions, searchParams.get("questionId"));
  const compilerQuery = useCompilerAvailability();
  const selectedCompiler = compilerQuery.data?.find((item) => item.language === language);

  useEffect(() => {
    if (!activeWeek) return;
    const queryQuestionId = searchParams.get("questionId");
    const validQuestion = questions.find((question) => question.id === queryQuestionId);
    if (
      !requestedWeekId ||
      requestedWeekId !== activeWeek.id ||
      (questions.length > 0 && !validQuestion)
    ) {
      const params = new URLSearchParams(searchParams);
      params.set("weekId", activeWeek.id);
      if (questions[0]) params.set("questionId", questions[0].id);
      else params.delete("questionId");
      setSearchParams(params, { replace: true });
    }
  }, [activeWeek, questions, requestedWeekId, searchParams, setSearchParams]);

  useEffect(() => {
    setSourceCode(activeQuestion?.starterCode[language] ?? starterCode(language));
    setResult(null);
    setRunError(null);
  }, [language, activeQuestion?.id, activeQuestion?.starterCode]);

  useEffect(() => {
    if (activeQuestion && !activeQuestion.allowedLanguages.includes(language)) {
      setLanguage(activeQuestion.allowedLanguages[0] ?? "rust");
    }
  }, [activeQuestion, language]);

  useEffect(() => {
    setActiveAttemptId(null);
  }, [activeWeek?.id, activeQuestion?.id, user?.uid]);

  useEffect(() => {
    localStorage.setItem("coding-arena-language", language);
  }, [language]);

  const executeMutation = useMutation({
    mutationFn: async (mode: "run" | "judge") => {
      if (!isTauri()) throw new Error("Run and judging are available in the Tauri desktop app.");
      if (!activeQuestion) throw new Error("Choose a published question first.");
      if (mode === "run") {
        return {
          kind: "run" as const,
          value: await invoke<RunResponse>("run_code", {
            request: { language, sourceCode, stdin, timeoutMs: activeQuestion.timeLimitMs },
          }),
        };
      }
      if (activeQuestion.examples.length === 0) {
        throw new Error("This question has no published sample cases to judge locally.");
      }
      const response = await invoke<JudgeResponse>("judge_submission", {
        request: {
          language,
          sourceCode,
          testCases: activeQuestion.examples.map(({ input, expectedOutput }) => ({
            input,
            expectedOutput,
          })),
          timeoutMs: activeQuestion.timeLimitMs,
        },
      });
      if (user) {
        const accepted = response.status === "accepted";
        const score = accepted
          ? activeQuestion.points
          : Math.floor(
              (activeQuestion.points * response.passedCount) / Math.max(response.totalCount, 1),
            );
        try {
          const attemptId =
            activeAttemptId ??
            (await createAttempt({
              uid: user.uid,
              weekId: activeQuestion.weekId,
              questionId: activeQuestion.id,
              language,
            }));
          setActiveAttemptId(accepted ? null : attemptId);
          await updateAttempt(attemptId, {
            status: accepted ? "solved" : "in_progress",
            language,
            failed: !accepted,
          });
        } catch {
          // The local judge result remains available while progress sync is unavailable.
        }
        try {
          await saveLocalSubmission({
            uid: user.uid,
            questionId: activeQuestion.id,
            weekId: activeQuestion.weekId,
            language,
            sourceCode,
            score,
            passedCount: response.passedCount,
            totalCount: response.totalCount,
          });
        } catch {
          // A local result is still useful when Firestore is temporarily unavailable.
        }
      }
      return { kind: "judge" as const, value: response };
    },
    onMutate: () => {
      setRunError(null);
      setResult(null);
    },
    onSuccess: (response) => setResult(response),
    onError: (error: Error) => setRunError(error.message),
  });

  function chooseQuestion(questionId: string) {
    const params = new URLSearchParams(searchParams);
    if (activeWeek) params.set("weekId", activeWeek.id);
    params.set("questionId", questionId);
    setSearchParams(params);
  }

  function chooseWeek(weekId: string) {
    const params = new URLSearchParams(searchParams);
    params.set("weekId", weekId);
    params.delete("questionId");
    setSearchParams(params);
  }

  function handleLanguage(value: string) {
    const nextLanguage = value as ProgrammingLanguage;
    setLanguage(nextLanguage);
    localStorage.setItem("coding-arena-language", nextLanguage);
  }

  const queryError = weeksQuery.error ?? questionsQuery.error;

  return (
    <div className="workspace-page">
      <div className="workspace-page-heading">
        <PageHeading
          title={activeWeek ? activeWeek.title : "Weekly workspace"}
          description={
            activeWeek
              ? activeWeek.description
              : "Pick up the current IoT Lab challenge and work locally."
          }
          actions={
            <div className="workspace-heading-actions">
              {weeks.length > 0 && (
                <label className="week-select-wrap">
                  <span>Week</span>
                  <select
                    aria-label="Choose a published week"
                    value={activeWeek?.id ?? ""}
                    onChange={(event) => chooseWeek(event.target.value)}
                  >
                    {weeks.map((week) => (
                      <option key={week.id} value={week.id}>
                        W{String(week.number).padStart(2, "0")} · {week.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} />
                </label>
              )}
              <Badge tone="quiet">
                <span className="local-badge-dot" /> Local bench
              </Badge>
            </div>
          }
        />
      </div>

      {queryError && (
        <div className="workspace-query-error">
          <ErrorState error={queryError} retry={() => void weeksQuery.refetch()} />
        </div>
      )}
      {weeksQuery.isPending && (
        <div className="workspace-loading">
          <span className="context-signal" /> Loading published challenge weeks…
        </div>
      )}
      {weeksQuery.isSuccess && weeks.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<FlaskConical size={21} />}
            title="The bench is ready"
            description="No challenge week is published yet. When the IoT Lab opens a weekly set, its questions will appear here."
            action={
              <Link className="text-action" to="/questions">
                Browse the question library <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {activeWeek && questionsQuery.isPending && (
        <div className="workspace-loading">
          <span className="context-signal" /> Loading this week’s questions…
        </div>
      )}
      {activeWeek && questionsQuery.isSuccess && questions.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<BookOpenText size={21} />}
            title="No questions published in this week"
            description="The IoT Lab has not added any questions to this challenge set yet."
          />
        </div>
      )}
      {activeQuestion && activeWeek && (
        <div className="editor-workspace">
          <aside className="problem-panel" aria-label="Weekly questions and problem statement">
            <div className="question-list-heading">
              <div>
                <h2>Questions</h2>
                <span>{questions.length} in this week</span>
              </div>
              <Link to="/questions" aria-label="Open question library">
                <SquareArrowOutUpRight size={14} />
              </Link>
            </div>
            <div className="question-select-list" role="list" aria-label="Questions in this week">
              {questions.map((question) => (
                <button
                  type="button"
                  className={`question-select-row${question.id === activeQuestion.id ? " selected" : ""}`}
                  key={question.id}
                  onClick={() => chooseQuestion(question.id)}
                  aria-current={question.id === activeQuestion.id ? "page" : undefined}
                >
                  <span className="question-order">{String(question.order).padStart(2, "0")}</span>
                  <span className="question-select-copy">
                    <strong>{question.title}</strong>
                    <small>
                      {question.difficulty} · {question.points} points
                    </small>
                  </span>
                  {question.id === activeQuestion.id && <span className="active-question-mark" />}
                </button>
              ))}
            </div>

            <div className="problem-content">
              <div className="problem-title-line">
                <Badge
                  tone={
                    activeQuestion.difficulty === "easy"
                      ? "signal"
                      : activeQuestion.difficulty === "medium"
                        ? "warning"
                        : "danger"
                  }
                >
                  {activeQuestion.difficulty}
                </Badge>
                <span className="question-code">
                  Q-{String(activeQuestion.order).padStart(2, "0")}
                </span>
              </div>
              <h2>{activeQuestion.title}</h2>
              <div className="problem-tags">
                {activeQuestion.topics.map((topic) => (
                  <span key={topic}>{topic}</span>
                ))}
              </div>
              <div className="problem-statement">{activeQuestion.description}</div>
              {activeQuestion.inputFormat && (
                <section className="problem-section">
                  <h3>Input format</h3>
                  <p>{activeQuestion.inputFormat}</p>
                </section>
              )}
              {activeQuestion.outputFormat && (
                <section className="problem-section">
                  <h3>Output format</h3>
                  <p>{activeQuestion.outputFormat}</p>
                </section>
              )}
              {activeQuestion.constraints.length > 0 && (
                <section className="problem-section">
                  <h3>Constraints</h3>
                  <ul>
                    {activeQuestion.constraints.map((line, index) => (
                      <li key={`${index}-${line}`}>{line}</li>
                    ))}
                  </ul>
                </section>
              )}
              {activeQuestion.examples.length > 0 && (
                <section className="problem-section sample-section">
                  <h3>Sample cases</h3>
                  {activeQuestion.examples.map((testCase, index) => (
                    <div className="sample-card" key={`${index}-${testCase.input.slice(0, 16)}`}>
                      <div className="sample-card-header">
                        <span>Sample {String(index + 1).padStart(2, "0")}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setStdin(testCase.input);
                            setRunError(null);
                          }}
                        >
                          Use input
                        </button>
                      </div>
                      <pre>{testCase.input || "(empty input)"}</pre>
                    </div>
                  ))}
                </section>
              )}
            </div>
          </aside>

          <section className="editor-column" aria-label="Solution editor and execution results">
            <div className="editor-toolbar">
              <div className="editor-file-label">
                <span className="file-code-icon">
                  <Code2 size={14} />
                </span>
                <span>
                  solution.{language === "cpp" ? "cpp" : language === "python" ? "py" : "rs"}
                </span>
                <span className="edited-mark" aria-label="Unsaved local code" />
              </div>
              <div className="editor-toolbar-actions">
                <label className="language-select-wrap">
                  <span className="sr-only">Programming language</span>
                  <select
                    aria-label="Programming language"
                    value={language}
                    onChange={(event) => handleLanguage(event.target.value)}
                  >
                    {activeQuestion.allowedLanguages.map((allowedLanguage) => (
                      <option value={allowedLanguage} key={allowedLanguage}>
                        {languageLabel(allowedLanguage)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} aria-hidden="true" />
                </label>
                {selectedCompiler && !selectedCompiler.available && (
                  <span className="compiler-missing">
                    <CircleAlert size={13} /> Compiler missing
                  </span>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={executeMutation.isPending || !isTauri()}
                  onClick={() => executeMutation.mutate("run")}
                >
                  <Play size={14} /> Run
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={
                    executeMutation.isPending || !isTauri() || activeQuestion.examples.length === 0
                  }
                  onClick={() => executeMutation.mutate("judge")}
                >
                  <Send size={14} /> Judge samples
                </Button>
              </div>
            </div>
            {compilerQuery.isSuccess && isTauri() && !selectedCompiler?.available && (
              <div className="compiler-warning">
                <CircleAlert size={14} /> {languageLabel(language)} is not installed. See{" "}
                <Link to="/settings">Settings</Link> for detected compilers.
              </div>
            )}
            {!isTauri() && (
              <div className="compiler-warning">
                <CircleAlert size={14} /> Local run commands are enabled when this workspace is
                launched in Tauri.
              </div>
            )}
            <div className="monaco-surface">
              <CodeEditor language={language} value={sourceCode} onChange={setSourceCode} />
            </div>
            <ExecutionPanel
              result={result}
              stdin={stdin}
              onStdinChange={setStdin}
              running={executeMutation.isPending}
              hasCases={activeQuestion.examples.length > 0}
              error={runError}
            />
            <div className="editor-statusbar">
              <span>
                <span className="status-dot" />{" "}
                {executeMutation.isPending ? "Execution in progress" : "Ready"}
              </span>
              <span>
                <Clock3 size={12} /> {activeQuestion.timeLimitMs} ms limit
              </span>
              <span>{activeQuestion.outputLimitBytes.toLocaleString("en-IN")} byte output cap</span>
              {result?.kind === "judge" && result.value.status === "accepted" && (
                <span className="accepted-label">
                  <Check size={12} /> Samples passed
                </span>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
