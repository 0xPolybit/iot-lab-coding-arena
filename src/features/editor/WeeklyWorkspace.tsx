import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  BookOpenText,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Code2,
  FlaskConical,
  Play,
  RotateCcw,
  Send,
  Settings2,
  SquareArrowOutUpRight,
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Badge } from "../../components/ui/Badge";
import { DifficultyBadge } from "../../components/ui/DifficultyBadge";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { PageHeading } from "../../components/PageHeading";
import {
  deterministicAttemptId,
  elapsedMsForAttempt,
  getAttempt,
  maxAttemptElapsedMs,
  saveAttemptElapsed,
} from "../../firebase/attempts";
import { listJudgeTestsForQuestion } from "../../firebase/questions";
import { recordLocalSubmission } from "../../firebase/submissions";
import { useCompilerAvailability } from "../../hooks/useCompilerAvailability";
import {
  LOCAL_PREFERENCE_KEYS,
  LOCAL_PREFERENCES_RESET_EVENT,
  readDefaultLanguage,
  saveDefaultLanguage,
} from "../settings/localPreferences";
import {
  useAccessibleCompanySheet,
  useCompanySheets,
  useSheetQuestions,
  weeklyQuestionKeys,
} from "../questions/useWeeklyQuestions";
import { selectFeaturedSheet } from "../questions/weekSelection.js";
import { buildCompanyGroups, sheetCompanyPath } from "../questions/companyBank.js";
import { bankTrail } from "../../app/titleTrail.js";
import { usePageTitleTrail } from "../../app/titleTrailContext";
import { starterCode } from "./starterCode";
import { validateLocalJudgeCases } from "../../lib/judgeLimits";
import {
  buildFunctionProgram,
  canonicalExpectedOutput,
  encodeFunctionInput,
  starterForQuestion,
} from "../../lib/functionRunner";
import { ExecutionPanel } from "./ExecutionPanel";
import type { CompanySheet, ProgrammingLanguage, Question } from "../../types/models";
import type { JudgeRequest, JudgeResponse } from "../../types/native";
import { useEditorPreferences } from "./useEditorPreferences";
import {
  draftStorageKey,
  isLegacyStdinProgram,
  loadDraft,
  preserveLegacyDraft,
  saveDraft,
} from "./workspaceStorage";
import { elapsedActiveSeconds } from "./timerClock.js";

const CodeEditor = lazy(() =>
  import("./CodeEditor").then((module) => ({ default: module.CodeEditor })),
);

type ExecutionMode = "run" | "submit";
type ExecutionResult = {
  kind: "judge";
  scope: "samples" | "submission";
  sampleCount: number;
  value: JudgeResponse;
} | null;
type AttemptLaunchStatus = "confirmation" | "starting" | "ready" | "error";
type AttemptLaunch = {
  key: string;
  status: AttemptLaunchStatus;
};
type TimerSession = {
  key: string;
  uid: string;
  weekId: string;
  questionId: string;
  attemptId: string;
  accumulatedMs: number;
  startedAtMs: number | null;
  language: ProgrammingLanguage;
};

function sessionElapsedMs(session: TimerSession, now = Date.now()): number {
  const sessionMs = session.startedAtMs === null ? 0 : Math.max(0, now - session.startedAtMs);
  return Math.min(maxAttemptElapsedMs, Math.max(0, Math.floor(session.accumulatedMs + sessionMs)));
}

function persistTimerSession(session: TimerSession, elapsedMs: number): Promise<void> {
  return saveAttemptElapsed({
    uid: session.uid,
    weekId: session.weekId,
    questionId: session.questionId,
    language: session.language,
    elapsedMs,
  });
}

const emptyWeeks: CompanySheet[] = [];
const emptyQuestions: Question[] = [];

function storedLanguage(): ProgrammingLanguage {
  return readDefaultLanguage();
}

const problemPanelWidthKey = LOCAL_PREFERENCE_KEYS.problemPanelWidth;
const executionPanelHeightKey = LOCAL_PREFERENCE_KEYS.executionPanelHeight;

function readDimension(key: string, fallback: number, min: number, max: number): number {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= min && value <= max ? value : fallback;
  } catch {
    return fallback;
  }
}

function writeDimension(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Panel resizing remains available for the current session.
  }
}

function formatElapsed(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return [hours, minutes, remainder].map((value) => String(value).padStart(2, "0")).join(":");
}

function languageLabel(language: ProgrammingLanguage): string {
  switch (language) {
    case "cpp":
      return "C++20";
    case "python":
      return "Python 3";
    case "java":
      return "Java";
    case "javascript":
      return "JavaScript";
    case "rust":
      return "Rust";
  }
}

function selectedQuestion(questions: Question[], questionId: string | null): Question | null {
  return questions.find((question) => question.id === questionId) ?? questions[0] ?? null;
}

export function WeeklyWorkspace() {
  const { user } = useAuth();
  const {
    sheetId: routeSheetId,
    weekId: legacyRouteWeekId,
    questionId: routeQuestionId,
  } = useParams();
  const routeWeekId = routeSheetId ?? legacyRouteWeekId;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [language, setLanguage] = useState<ProgrammingLanguage>(storedLanguage);
  const [draft, setDraft] = useState<{ key: string; code: string; dirty: boolean } | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [draftSaveState, setDraftSaveState] = useState<
    "starter" | "saving" | "saved" | "unavailable" | "migrated" | "legacy"
  >("starter");
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [elapsedBaseMs, setElapsedBaseMs] = useState(0);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null);
  const timerSessionRef = useRef<TimerSession | null>(null);
  const flushActiveSessionRef = useRef<() => Promise<void>>(async () => undefined);
  const allowWindowCloseRef = useRef(false);
  const [attemptLaunch, setAttemptLaunch] = useState<AttemptLaunch | null>(null);
  const [attemptLaunchError, setAttemptLaunchError] = useState<string | null>(null);
  const [result, setResult] = useState<ExecutionResult>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [problemPanelWidth, setProblemPanelWidth] = useState(() =>
    readDimension(problemPanelWidthKey, 370, 280, 740),
  );
  const [executionPanelHeight, setExecutionPanelHeight] = useState(() =>
    readDimension(executionPanelHeightKey, 226, 150, 560),
  );
  const [timerNow, setTimerNow] = useState(Date.now());
  const problemPanelRef = useRef<HTMLElement>(null);
  const editorColumnRef = useRef<HTMLElement>(null);
  const attemptCancelButtonRef = useRef<HTMLButtonElement>(null);
  const problemResizeRef = useRef(false);
  const executionResizeRef = useRef<{ pointerY: number; height: number } | null>(null);
  const { preferences: editorPreferences, updatePreferences: updateEditorPreferences } =
    useEditorPreferences();
  const weeksQuery = useCompanySheets();
  const weeks = weeksQuery.data ?? emptyWeeks;
  const requestedWeekId = routeWeekId ?? searchParams.get("sheetId") ?? searchParams.get("weekId");
  const accessibleWeekQuery = useAccessibleCompanySheet(
    requestedWeekId ?? undefined,
    Boolean(requestedWeekId && !weeks.some((week) => week.id === requestedWeekId)),
  );
  const activeWeek = useMemo<CompanySheet | null>(() => {
    if (requestedWeekId) {
      return weeks.find((week) => week.id === requestedWeekId) ?? accessibleWeekQuery.data ?? null;
    }
    return selectFeaturedSheet(weeks);
  }, [accessibleWeekQuery.data, weeks, requestedWeekId]);
  // The bank groups sheets by company, so the company link is built from the same grouping.
  const bankGroups = useMemo(
    () =>
      buildCompanyGroups(
        activeWeek && !weeks.some((week) => week.id === activeWeek.id)
          ? [...weeks, activeWeek]
          : weeks,
      ),
    [activeWeek, weeks],
  );
  const companyLink =
    (activeWeek ? sheetCompanyPath(bankGroups, activeWeek.id) : null) ?? "/questions";
  const questionsQuery = useSheetQuestions(activeWeek?.id);
  const questions = questionsQuery.data ?? emptyQuestions;
  const requestedQuestionId = routeQuestionId ?? searchParams.get("questionId");
  const activeQuestion = routeQuestionId
    ? (questions.find((question) => question.id === routeQuestionId) ?? null)
    : selectedQuestion(questions, requestedQuestionId);
  const attemptUserId = user?.uid ?? null;
  const attemptWeekId = activeQuestion?.weekId ?? null;
  const attemptQuestionId = activeQuestion?.id ?? null;
  const attemptKey =
    attemptUserId && attemptWeekId && attemptQuestionId
      ? `${attemptUserId}~${attemptWeekId}~${attemptQuestionId}`
      : null;
  const currentAttemptLaunch = attemptLaunch?.key === attemptKey ? attemptLaunch : null;
  const attemptLaunchStatus = attemptKey ? (currentAttemptLaunch?.status ?? "confirmation") : null;
  const attemptReady = attemptLaunchStatus === "ready";
  const attemptDialogVisible = Boolean(activeQuestion && activeWeek && attemptKey) && !attemptReady;
  const compilerQuery = useCompilerAvailability();
  const selectedCompiler = compilerQuery.data?.find((item) => item.language === language);
  const draftKey =
    user && activeQuestion
      ? draftStorageKey(user.uid, activeQuestion.weekId, activeQuestion.id, language)
      : null;
  const starter = activeQuestion
    ? (starterForQuestion(activeQuestion, language) ?? starterCode(language))
    : starterCode(language);
  const draftLoaded = Boolean(draftKey && draft?.key === draftKey);
  const sourceCode = draftLoaded ? draft!.code : starter;
  const elapsedSeconds = elapsedActiveSeconds(elapsedBaseMs, timerStartedAt, timerNow);
  const configuredLanguages = activeQuestion
    ? activeQuestion.allowedLanguages.filter(
        (allowedLanguage) =>
          !isTauri() ||
          !compilerQuery.isSuccess ||
          compilerQuery.data.some((compiler) => compiler.language === allowedLanguage),
      )
    : [];
  const missingCompilerLabels = configuredLanguages
    .filter((allowedLanguage) => {
      const compiler = compilerQuery.data?.find((item) => item.language === allowedLanguage);
      return isTauri() && compilerQuery.isSuccess && compiler?.available === false;
    })
    .map(languageLabel);
  const missingCompilerDiagnostics = configuredLanguages
    .map((allowedLanguage) => compilerQuery.data?.find((item) => item.language === allowedLanguage))
    .filter((compiler) => compiler?.available === false && compiler.diagnostic)
    .map((compiler) => compiler!.diagnostic!);

  useEffect(() => {
    if (!activeWeek || routeWeekId) return;
    const queryQuestionId = searchParams.get("questionId");
    const validQuestion = questions.find((question) => question.id === queryQuestionId);
    if (
      !requestedWeekId ||
      requestedWeekId !== activeWeek.id ||
      (questions.length > 0 && !validQuestion)
    ) {
      const params = new URLSearchParams(searchParams);
      params.set("sheetId", activeWeek.id);
      params.delete("weekId");
      if (questions[0]) params.set("questionId", questions[0].id);
      else params.delete("questionId");
      setSearchParams(params, { replace: true });
    }
  }, [activeWeek, questions, requestedWeekId, routeWeekId, searchParams, setSearchParams]);

  useEffect(() => {
    if (!routeWeekId || !routeQuestionId || !questionsQuery.isSuccess || questions.length === 0) {
      return;
    }
    if (!questions.some((question) => question.id === routeQuestionId)) {
      navigate(
        `/sheet/${encodeURIComponent(routeWeekId)}/question/${encodeURIComponent(questions[0].id)}`,
        { replace: true },
      );
    }
  }, [navigate, questions, questionsQuery.isSuccess, routeQuestionId, routeWeekId]);

  useEffect(() => {
    if (!draftKey) return;
    let savedCode = loadDraft(draftKey);
    let saveState: typeof draftSaveState = savedCode === null ? "starter" : "saved";
    if (
      savedCode &&
      activeQuestion?.functionSignature &&
      isLegacyStdinProgram(savedCode, language)
    ) {
      if (preserveLegacyDraft(draftKey, savedCode) && saveDraft(draftKey, starter)) {
        savedCode = starter;
        saveState = "migrated";
      } else {
        saveState = "legacy";
      }
    }
    setDraft({ key: draftKey, code: savedCode ?? starter, dirty: false });
    setDraftSaveState(saveState);
  }, [activeQuestion?.functionSignature, draftKey, language, starter]);

  useEffect(() => {
    if (!draftKey || draft?.key !== draftKey || !draft.dirty) return;
    setDraftSaveState("saving");
    const timeout = window.setTimeout(() => {
      const saved = saveDraft(draftKey, draft.code);
      setDraft((current) => (current?.key === draftKey ? { ...current, dirty: false } : current));
      setDraftSaveState(saved ? "saved" : "unavailable");
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [draft, draftKey]);

  useEffect(() => {
    if (!draftKey) return;
    const currentKey = draftKey;
    return () => {
      const latest = draftRef.current;
      if (latest?.key === currentKey && latest.dirty) saveDraft(currentKey, latest.code);
    };
  }, [draftKey]);

  useEffect(() => {
    setResult(null);
    setRunError(null);
  }, [language, activeQuestion?.id]);

  useEffect(() => {
    if (activeQuestion && !activeQuestion.allowedLanguages.includes(language)) {
      setLanguage(activeQuestion.allowedLanguages[0] ?? "python");
    }
  }, [activeQuestion, language]);

  useEffect(() => {
    const session = timerSessionRef.current;
    if (
      session &&
      session.weekId === activeQuestion?.weekId &&
      session.questionId === activeQuestion.id
    ) {
      timerSessionRef.current = { ...session, language };
    }
  }, [activeQuestion?.id, activeQuestion?.weekId, language]);

  useEffect(() => {
    const previousSession = timerSessionRef.current;
    if (previousSession && previousSession.key !== attemptKey) {
      if (previousSession.startedAtMs !== null) {
        void persistTimerSession(previousSession, sessionElapsedMs(previousSession)).catch(() => {
          // The user may have navigated away; the workspace displays a retry on explicit close.
        });
      }
      timerSessionRef.current = null;
    }
    setActiveAttemptId(null);
    setElapsedBaseMs(0);
    setTimerStartedAt(null);
    setAttemptLaunchError(null);
    if (!attemptKey) {
      setAttemptLaunch(null);
      return;
    }
    setAttemptLaunch({ key: attemptKey, status: "confirmation" });
  }, [attemptKey]);

  useEffect(() => {
    if (!attemptDialogVisible) return;
    attemptCancelButtonRef.current?.focus();
  }, [attemptDialogVisible, attemptLaunchStatus]);

  useEffect(() => {
    saveDefaultLanguage(language);
  }, [language]);

  useEffect(() => {
    const resetPanels = () => {
      setProblemPanelWidth(370);
      setExecutionPanelHeight(226);
    };
    window.addEventListener(LOCAL_PREFERENCES_RESET_EVENT, resetPanels);
    return () => window.removeEventListener(LOCAL_PREFERENCES_RESET_EVENT, resetPanels);
  }, []);

  useEffect(() => {
    writeDimension(problemPanelWidthKey, problemPanelWidth);
  }, [problemPanelWidth]);

  useEffect(() => {
    writeDimension(executionPanelHeightKey, executionPanelHeight);
  }, [executionPanelHeight]);

  useEffect(() => {
    if (timerStartedAt === null) return;
    setTimerNow(Date.now());
    const interval = window.setInterval(() => setTimerNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timerStartedAt]);

  useEffect(() => {
    return () => {
      const session = timerSessionRef.current;
      if (!session || session.startedAtMs === null) return;
      const elapsedMs = sessionElapsedMs(session);
      timerSessionRef.current = { ...session, accumulatedMs: elapsedMs, startedAtMs: null };
      void persistTimerSession(session, elapsedMs)
        .then(() =>
          Promise.all([
            queryClient.invalidateQueries({
              queryKey: weeklyQuestionKeys.attempts(session.uid, session.weekId),
            }),
            queryClient.invalidateQueries({ queryKey: ["leaderboard", session.weekId] }),
          ]),
        )
        .catch(() => {
          // An unmount cannot hold the route; the normal close path reports save errors.
        });
    };
  }, [queryClient]);

  useEffect(() => {
    if (!isTauri()) return;
    const appWindow = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void appWindow
      .onCloseRequested(async (event) => {
        if (allowWindowCloseRef.current) return;
        event.preventDefault();
        try {
          await flushActiveSessionRef.current();
          allowWindowCloseRef.current = true;
          await appWindow.close();
        } catch (error) {
          setRunError(
            error instanceof Error
              ? `The question timer could not be saved, so the app stayed open: ${error.message}`
              : "The question timer could not be saved, so the app stayed open.",
          );
        }
      })
      .then((stopListening) => {
        if (disposed) stopListening();
        else unlisten = stopListening;
      })
      .catch(() => {
        // Closing the app remains available if the platform does not expose this event.
      });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  function updateSourceCode(code: string) {
    if (draftKey) setDraft({ key: draftKey, code, dirty: true });
  }

  function updateProblemWidth(clientX: number) {
    const bounds = problemPanelRef.current?.parentElement?.getBoundingClientRect();
    if (!bounds) return;
    const next = Math.round(Math.min(Math.max(clientX - bounds.left, 280), bounds.width * 0.52));
    setProblemPanelWidth(next);
  }

  function updateExecutionHeight(clientY: number) {
    const bounds = editorColumnRef.current?.getBoundingClientRect();
    const resize = executionResizeRef.current;
    if (!bounds || !resize) return;
    const next = Math.round(
      Math.min(Math.max(resize.height + resize.pointerY - clientY, 150), bounds.height * 0.62),
    );
    setExecutionPanelHeight(next);
  }

  async function flushActiveSession(): Promise<void> {
    const session = timerSessionRef.current;
    if (!session || session.startedAtMs === null) return;

    const elapsedMs = sessionElapsedMs(session);
    timerSessionRef.current = { ...session, accumulatedMs: elapsedMs, startedAtMs: null };
    setElapsedBaseMs(elapsedMs);
    setTimerStartedAt(null);
    try {
      await persistTimerSession(session, elapsedMs);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: weeklyQuestionKeys.attempts(session.uid, session.weekId),
        }),
        queryClient.invalidateQueries({ queryKey: ["leaderboard", session.weekId] }),
      ]);
    } catch (error) {
      timerSessionRef.current = session;
      setElapsedBaseMs(session.accumulatedMs);
      setTimerStartedAt(session.startedAtMs);
      throw error;
    }
  }
  flushActiveSessionRef.current = flushActiveSession;

  function currentSessionElapsedMs(): number {
    const session = timerSessionRef.current;
    return session ? sessionElapsedMs(session) : elapsedBaseMs;
  }

  function handleProblemResizeKey(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setProblemPanelWidth((width) =>
        Math.max(280, Math.min(740, width + (event.key === "ArrowRight" ? 16 : -16))),
      );
    }
  }

  function handleExecutionResizeKey(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setExecutionPanelHeight((height) =>
        Math.max(150, Math.min(560, height + (event.key === "ArrowUp" ? 16 : -16))),
      );
    }
  }

  const executeMutation = useMutation({
    mutationFn: async (mode: ExecutionMode) => {
      if (!attemptReady) {
        throw new Error("Confirm that you want to start this question before running code.");
      }
      if (!isTauri()) throw new Error("Run and judging are available in the Tauri desktop app.");
      if (!activeQuestion) throw new Error("Choose a published question first.");
      const rawSampleCases: JudgeRequest["testCases"] = activeQuestion.examples.map(
        ({ input, expectedOutput, timeLimitMs }) => ({
          input,
          expectedOutput,
          timeLimitMs: timeLimitMs ?? null,
        }),
      );
      let rawTestCases = rawSampleCases;
      if (mode === "run") {
        if (rawSampleCases.length === 0) throw new Error("No sample cases are configured to run.");
      } else {
        const judgeTests = await listJudgeTestsForQuestion(
          activeQuestion.weekId,
          activeQuestion.id,
        );
        rawTestCases = [
          ...rawSampleCases,
          ...judgeTests.map(({ input, expectedOutput, timeLimitMs }) => ({
            input,
            expectedOutput,
            timeLimitMs: timeLimitMs ?? null,
          })),
        ];
        if (rawTestCases.length === 0) {
          throw new Error("No sample or judge tests are configured for this question yet.");
        }
      }
      const signature = activeQuestion.functionSignature;
      const testCases = signature
        ? rawTestCases.map((testCase) => ({
            ...testCase,
            input: encodeFunctionInput(testCase.input, signature),
            expectedOutput: canonicalExpectedOutput(testCase.expectedOutput, signature),
          }))
        : rawTestCases;
      const caseLimitErrors = validateLocalJudgeCases(testCases);
      if (caseLimitErrors.length) throw new Error(caseLimitErrors[0]);

      const runId = crypto.randomUUID();
      setActiveRunId(runId);
      let response: JudgeResponse;
      try {
        response = await invoke<JudgeResponse>("judge_submission", {
          request: {
            runId,
            language,
            sourceCode: signature
              ? buildFunctionProgram(sourceCode, signature, language)
              : sourceCode,
            testCases,
            timeoutMs: activeQuestion.timeLimitMs,
            outputLimitBytes: activeQuestion.outputLimitBytes,
          },
        });
      } finally {
        setActiveRunId(null);
      }
      if (mode === "submit" && user && response.status !== "CANCELLED") {
        try {
          const attemptId =
            activeAttemptId ??
            deterministicAttemptId(user.uid, activeQuestion.weekId, activeQuestion.id);
          const elapsedMs = currentSessionElapsedMs();
          setActiveAttemptId(attemptId);
          await recordLocalSubmission({
            uid: user.uid,
            attemptId,
            questionId: activeQuestion.id,
            weekId: activeQuestion.weekId,
            language,
            status: response.status,
            runtimeMs: response.runtimeMs,
            elapsedMs,
            score: Math.floor(
              (activeQuestion.points * response.passedCount) / Math.max(1, response.totalCount),
            ),
            failedTests: response.failedTests,
            passedTests: response.passedCount,
            totalTests: response.totalCount,
          });
          const session = timerSessionRef.current ?? {
            key: `${user.uid}~${activeQuestion.weekId}~${activeQuestion.id}`,
            uid: user.uid,
            weekId: activeQuestion.weekId,
            questionId: activeQuestion.id,
            attemptId,
            accumulatedMs: elapsedMs,
            startedAtMs: null,
            language,
          };
          const continuedElapsedMs = Math.max(elapsedMs, sessionElapsedMs(session));
          const accepted = response.status === "ACCEPTED";
          const nextStartedAt = accepted ? null : Date.now();
          timerSessionRef.current = {
            ...session,
            accumulatedMs: accepted ? elapsedMs : continuedElapsedMs,
            startedAtMs: nextStartedAt,
            language,
          };
          setElapsedBaseMs(accepted ? elapsedMs : continuedElapsedMs);
          setTimerStartedAt(nextStartedAt);
          await queryClient.invalidateQueries({
            queryKey: weeklyQuestionKeys.attempts(user.uid, activeQuestion.weekId),
          });
          await queryClient.invalidateQueries({
            queryKey: ["leaderboard", activeQuestion.weekId],
          });
        } catch (error) {
          setRunError(
            error instanceof Error
              ? `The local judge finished, but this submission could not be saved: ${error.message}`
              : "The local judge finished, but this submission could not be saved.",
          );
        }
      }
      return {
        kind: "judge" as const,
        scope: mode === "run" ? ("samples" as const) : ("submission" as const),
        sampleCount: rawSampleCases.length,
        value: response,
      };
    },
    onMutate: () => {
      setRunError(null);
      setResult(null);
    },
    onSuccess: (response) => setResult(response),
    onError: (error: Error) => setRunError(error.message),
  });

  async function chooseQuestion(questionId: string) {
    if (questionId === activeQuestion?.id) return;
    try {
      await flushActiveSession();
    } catch (error) {
      setRunError(error instanceof Error ? error.message : "Could not save question time.");
      return;
    }
    if (routeWeekId) {
      navigate(
        `/sheet/${encodeURIComponent(routeWeekId)}/question/${encodeURIComponent(questionId)}`,
      );
      return;
    }
    const params = new URLSearchParams(searchParams);
    if (activeWeek) params.set("sheetId", activeWeek.id);
    params.delete("weekId");
    params.set("questionId", questionId);
    setSearchParams(params);
  }

  async function leaveQuestion() {
    try {
      await flushActiveSession();
    } catch (error) {
      setRunError(error instanceof Error ? error.message : "Could not save question time.");
      return;
    }
    const weekId = activeWeek?.id ?? routeWeekId;
    navigate(sheetCompanyPath(bankGroups, weekId) ?? "/questions", { replace: true });
  }

  async function confirmQuestionOpen(retry = false) {
    if (
      !attemptKey ||
      !attemptUserId ||
      !attemptWeekId ||
      !attemptQuestionId ||
      (attemptLaunchStatus !== "confirmation" && !(retry && attemptLaunchStatus === "error"))
    ) {
      return;
    }

    setAttemptLaunchError(null);
    setAttemptLaunch({ key: attemptKey, status: "starting" });
    try {
      const attempt = await getAttempt({
        uid: attemptUserId,
        weekId: attemptWeekId,
        questionId: attemptQuestionId,
      });
      const attemptId = deterministicAttemptId(attemptUserId, attemptWeekId, attemptQuestionId);
      const accumulatedMs = elapsedMsForAttempt(attempt);
      const startedAtMs = attempt?.status === "solved" ? null : Date.now();
      timerSessionRef.current = {
        key: attemptKey,
        uid: attemptUserId,
        weekId: attemptWeekId,
        questionId: attemptQuestionId,
        attemptId,
        accumulatedMs,
        startedAtMs,
        language,
      };
      setActiveAttemptId(attemptId);
      setElapsedBaseMs(accumulatedMs);
      setTimerStartedAt(startedAtMs);
      setTimerNow(Date.now());
      setAttemptLaunch({ key: attemptKey, status: "ready" });
    } catch (error) {
      setAttemptLaunchError(
        error instanceof Error
          ? `The timer could not be started: ${error.message}`
          : "Question progress could not be loaded.",
      );
      setAttemptLaunch({ key: attemptKey, status: "error" });
    }
  }

  function handleAttemptDialogKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    event.stopPropagation();
    if (event.key === "Escape" && attemptLaunchStatus !== "starting") {
      event.preventDefault();
      leaveQuestion();
      return;
    }
    if (event.key !== "Tab") return;

    const buttons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
    const first = buttons.item(0);
    const last = buttons.item(buttons.length - 1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function chooseWeek(weekId: string) {
    if (routeWeekId) {
      navigate(`/arena?sheetId=${encodeURIComponent(weekId)}`);
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.set("sheetId", weekId);
    params.delete("weekId");
    params.delete("questionId");
    setSearchParams(params);
  }

  function handleLanguage(value: string) {
    const nextLanguage = value as ProgrammingLanguage;
    setLanguage(nextLanguage);
    saveDefaultLanguage(nextLanguage);
  }

  const queryError = weeksQuery.error ?? questionsQuery.error ?? accessibleWeekQuery.error;
  const trailTitle = routeQuestionId ? (activeQuestion?.title ?? "Question") : "Workspace";
  usePageTitleTrail(
    activeWeek
      ? bankTrail({ company: activeWeek.company, companyPath: companyLink, title: trailTitle })
      : null,
  );

  return (
    <div className="workspace-page">
      <div className="workspace-page-heading">
        <PageHeading
          title={activeWeek ? activeWeek.title : "Workspace"}
          description={
            activeWeek
              ? activeWeek.description
              : "Choose a company interview sheet and solve at your own pace."
          }
          actions={
            <div className="workspace-heading-actions">
              {weeks.length > 0 && (
                <label className="week-select-wrap">
                  <span>Sheet</span>
                  <select
                    aria-label="Choose a company sheet"
                    value={activeWeek?.id ?? ""}
                    onChange={(event) => chooseWeek(event.target.value)}
                  >
                    {weeks.map((week) => (
                      <option key={week.id} value={week.id}>
                        {week.company} · {week.title}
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
          <ErrorState
            error={queryError}
            retry={() =>
              void (accessibleWeekQuery.isError
                ? accessibleWeekQuery.refetch()
                : questionsQuery.isError
                  ? questionsQuery.refetch()
                  : weeksQuery.refetch())
            }
          />
        </div>
      )}
      {weeksQuery.isPending && (
        <div className="workspace-loading">
          <span className="context-signal" /> Loading the questions bank…
        </div>
      )}
      {requestedWeekId && accessibleWeekQuery.isPending && !activeWeek && (
        <div className="workspace-loading" role="status">
          <span className="context-signal" /> Loading this company sheet…
        </div>
      )}
      {weeksQuery.isSuccess && weeks.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<FlaskConical size={21} />}
            title="The bench is ready"
            description="The questions bank has no published sets yet. Ask an administrator to add an interview set."
            action={
              <Link className="text-action" to="/questions">
                Browse the questions bank <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {activeWeek && questionsQuery.isPending && (
        <div className="workspace-loading">
          <span className="context-signal" /> Loading this sheet’s questions…
        </div>
      )}
      {requestedWeekId && weeksQuery.isSuccess && !activeWeek && !accessibleWeekQuery.isPending && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<BookOpenText size={21} />}
            title="This company sheet is unavailable"
            description="It may be a draft, or it may no longer be available to your account."
            action={
              <Link className="text-action" to="/questions">
                Return to the questions bank <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {routeQuestionId && activeWeek && questionsQuery.isSuccess && questions.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<BookOpenText size={21} />}
            title="This question is unavailable"
            description="The question may have been unpublished or removed from this company sheet."
            action={
              <Link className="text-action" to={companyLink}>
                Return to this sheet <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {activeWeek && questionsQuery.isSuccess && questions.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<BookOpenText size={21} />}
            title="No questions published in this sheet"
            description="Only published questions are available to solve. Check the question’s Published status in Admin → Questions."
          />
        </div>
      )}
      {activeQuestion && activeWeek && attemptReady && (
        <div
          className="editor-workspace"
          style={
            {
              "--problem-panel-width": `${problemPanelWidth}px`,
              "--execution-panel-height": `${executionPanelHeight}px`,
            } as CSSProperties
          }
        >
          <aside
            ref={problemPanelRef}
            className="problem-panel"
            aria-label="Company sheet questions and problem statement"
          >
            <div className="question-list-heading">
              <div>
                <h2>Questions</h2>
                <span>{questions.length} in this sheet</span>
              </div>
              <Link to={companyLink} aria-label={`Back to ${activeWeek.company} questions`}>
                <SquareArrowOutUpRight size={14} />
              </Link>
            </div>
            <div
              className="question-select-list"
              role="list"
              aria-label="Questions in this company sheet"
            >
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
              <div className="problem-company-line">
                {activeWeek.companyLogoUrl && (
                  <img
                    src={activeWeek.companyLogoUrl}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                  />
                )}
                <span>{activeWeek.company}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWeek.title}</span>
              </div>
              <div className="problem-title-line">
                <DifficultyBadge difficulty={activeQuestion.difficulty} />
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
              <div className="problem-statement">
                <MarkdownPreview source={activeQuestion.description} />
              </div>
              {activeQuestion.inputFormat && (
                <section className="problem-section">
                  <h3>Input format</h3>
                  <MarkdownPreview source={activeQuestion.inputFormat} />
                </section>
              )}
              {activeQuestion.outputFormat && (
                <section className="problem-section">
                  <h3>Output format</h3>
                  <MarkdownPreview source={activeQuestion.outputFormat} />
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
            </div>
          </aside>

          <button
            type="button"
            className="workspace-column-resizer"
            role="separator"
            aria-label="Resize question panel"
            aria-orientation="vertical"
            aria-valuemin={280}
            aria-valuemax={740}
            aria-valuenow={problemPanelWidth}
            aria-keyshortcuts="ArrowLeft ArrowRight"
            onKeyDown={handleProblemResizeKey}
            onPointerDown={(event) => {
              problemResizeRef.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (problemResizeRef.current) updateProblemWidth(event.clientX);
            }}
            onPointerUp={() => {
              problemResizeRef.current = false;
            }}
            onLostPointerCapture={() => {
              problemResizeRef.current = false;
            }}
          />

          <section
            ref={editorColumnRef}
            className="editor-column"
            aria-label="Solution editor and execution results"
          >
            <div className="editor-toolbar">
              <div className="editor-file-label">
                <span className="file-code-icon">
                  <Code2 size={14} />
                </span>
                <span>
                  {language === "java"
                    ? "Main.java"
                    : `solution.${
                        language === "cpp"
                          ? "cpp"
                          : language === "python"
                            ? "py"
                            : language === "javascript"
                              ? "js"
                              : "rs"
                      }`}
                </span>
                <span className="draft-save-state" role="status" aria-live="polite">
                  {draftSaveState === "saving"
                    ? "Saving draft…"
                    : draftSaveState === "saved"
                      ? "Saved locally"
                      : draftSaveState === "unavailable"
                        ? "Local draft storage unavailable"
                        : draftSaveState === "migrated"
                          ? "Function starter loaded · old draft preserved"
                          : draftSaveState === "legacy"
                            ? "Old-format draft · reset to use function tests"
                            : "Starter code"}
                </span>
              </div>
              <div className="editor-toolbar-actions">
                <span className="elapsed-timer" title="Time spent on this question">
                  <Clock3 size={13} aria-hidden="true" />
                  <span className="sr-only">Elapsed time</span>
                  <time dateTime={`PT${elapsedSeconds}S`}>{formatElapsed(elapsedSeconds)}</time>
                </span>
                <label className="language-select-wrap">
                  <span className="sr-only">Programming language</span>
                  <select
                    aria-label="Programming language"
                    value={language}
                    onChange={(event) => handleLanguage(event.target.value)}
                  >
                    {configuredLanguages.length === 0 ? (
                      <option value={language}>No supported language</option>
                    ) : (
                      configuredLanguages.map((allowedLanguage) => {
                        const compiler = compilerQuery.data?.find(
                          (item) => item.language === allowedLanguage,
                        );
                        const unavailable =
                          isTauri() && compilerQuery.isSuccess && compiler?.available === false;
                        return (
                          <option
                            value={allowedLanguage}
                            key={allowedLanguage}
                            disabled={unavailable}
                          >
                            {languageLabel(allowedLanguage)}
                            {unavailable ? " · unavailable" : ""}
                          </option>
                        );
                      })
                    )}
                  </select>
                  <ChevronDown size={13} aria-hidden="true" />
                </label>
                <details className="editor-options">
                  <summary aria-label="Editor display settings" title="Editor display settings">
                    <Settings2 size={15} aria-hidden="true" />
                  </summary>
                  <div className="editor-options-popover">
                    <label>
                      <span>Font size</span>
                      <select
                        value={editorPreferences.fontSize}
                        onChange={(event) =>
                          updateEditorPreferences({ fontSize: Number(event.target.value) })
                        }
                      >
                        {[12, 13, 14, 15, 16, 18, 20, 22].map((size) => (
                          <option key={size} value={size}>
                            {size}px
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Tab size</span>
                      <select
                        value={editorPreferences.tabSize}
                        onChange={(event) =>
                          updateEditorPreferences({ tabSize: Number(event.target.value) as 2 | 4 })
                        }
                      >
                        <option value={2}>2 spaces</option>
                        <option value={4}>4 spaces</option>
                      </select>
                    </label>
                    <label className="editor-minimap-option">
                      <input
                        type="checkbox"
                        checked={editorPreferences.minimap}
                        onChange={(event) =>
                          updateEditorPreferences({ minimap: event.target.checked })
                        }
                      />
                      <span>Show minimap</span>
                    </label>
                  </div>
                </details>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={
                    executeMutation.isPending ||
                    !attemptReady ||
                    !isTauri() ||
                    !selectedCompiler?.available ||
                    !draftLoaded ||
                    activeQuestion.examples.length === 0
                  }
                  onClick={() => executeMutation.mutate("run")}
                  title="Run (Ctrl/Cmd + Enter)"
                >
                  <Play size={14} /> Run
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={
                    executeMutation.isPending ||
                    !attemptReady ||
                    !isTauri() ||
                    !selectedCompiler?.available ||
                    !draftLoaded
                  }
                  onClick={() => executeMutation.mutate("submit")}
                  title="Submit (Ctrl/Cmd + Shift + Enter)"
                >
                  <Send size={14} /> Submit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!draftLoaded}
                  onClick={() => {
                    if (
                      !window.confirm("Reset this language draft to the question’s starter code?")
                    ) {
                      return;
                    }
                    updateSourceCode(starter);
                  }}
                  title="Reset to starter code"
                >
                  <RotateCcw size={14} /> Reset
                </Button>
              </div>
            </div>
            {compilerQuery.isPending && isTauri() && (
              <div className="compiler-warning" role="status">
                <CircleAlert size={14} /> Checking installed languages…
              </div>
            )}
            {compilerQuery.isError && isTauri() && (
              <div className="compiler-warning" role="alert">
                <CircleAlert size={14} /> Could not detect local compilers. Check again in{" "}
                <Link to="/settings">Settings</Link>.
              </div>
            )}
            {compilerQuery.isSuccess && isTauri() && missingCompilerLabels.length > 0 && (
              <div className="compiler-warning">
                <CircleAlert size={14} /> Unavailable toolchains: {missingCompilerLabels.join(", ")}
                {missingCompilerDiagnostics.length > 0
                  ? ` ${missingCompilerDiagnostics.join(" ")}`
                  : ". Install the compiler and add it to PATH."}{" "}
                Check compiler detection in <Link to="/settings">Settings</Link>.
              </div>
            )}
            {!isTauri() && (
              <div className="compiler-warning">
                <CircleAlert size={14} /> Local run commands are enabled when this workspace is
                launched in Tauri.
              </div>
            )}
            <div className="monaco-surface" aria-busy={!draftLoaded}>
              {draftLoaded ? (
                <Suspense
                  fallback={
                    <div className="editor-restore-state" role="status">
                      <span className="context-signal" /> Loading the code editor…
                    </div>
                  }
                >
                  <CodeEditor
                    key={draftKey}
                    language={language}
                    value={sourceCode}
                    onChange={updateSourceCode}
                    preferences={editorPreferences}
                    onRun={() => {
                      if (
                        attemptReady &&
                        !executeMutation.isPending &&
                        selectedCompiler?.available
                      ) {
                        executeMutation.mutate("run");
                      }
                    }}
                    onSubmit={() => {
                      if (
                        attemptReady &&
                        !executeMutation.isPending &&
                        selectedCompiler?.available
                      ) {
                        executeMutation.mutate("submit");
                      }
                    }}
                  />
                </Suspense>
              ) : (
                <div className="editor-restore-state" role="status">
                  <span className="context-signal" /> Restoring this language draft…
                </div>
              )}
            </div>
            <button
              type="button"
              className="execution-panel-resizer"
              role="separator"
              aria-label="Resize execution output panel"
              aria-orientation="horizontal"
              aria-valuemin={150}
              aria-valuemax={560}
              aria-valuenow={executionPanelHeight}
              aria-keyshortcuts="ArrowUp ArrowDown"
              onKeyDown={handleExecutionResizeKey}
              onPointerDown={(event) => {
                executionResizeRef.current = {
                  pointerY: event.clientY,
                  height: executionPanelHeight,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => updateExecutionHeight(event.clientY)}
              onPointerUp={() => {
                executionResizeRef.current = null;
              }}
              onLostPointerCapture={() => {
                executionResizeRef.current = null;
              }}
            />
            <ExecutionPanel
              result={result}
              running={executeMutation.isPending}
              executionMode={executeMutation.isPending ? (executeMutation.variables ?? null) : null}
              onCancel={
                activeRunId
                  ? () => {
                      void invoke<boolean>("cancel_run", { runId: activeRunId }).catch(() => {
                        setRunError(
                          "Could not cancel the local process. It will stop at its time limit.",
                        );
                      });
                    }
                  : undefined
              }
              samples={activeQuestion.examples}
              functionSignature={activeQuestion.functionSignature}
              points={activeQuestion.points}
              error={runError}
            />
            <div className="editor-statusbar">
              <div className="execution-pipeline" aria-label="Compile, run, and judge">
                <span className={executeMutation.isPending ? "pipeline-active" : ""}>Compile</span>
                <ChevronDown size={11} className="pipeline-arrow" aria-hidden="true" />
                <span className={result?.kind === "judge" ? "pipeline-active" : ""}>Run</span>
                <ChevronDown size={11} className="pipeline-arrow" aria-hidden="true" />
                <span className={result?.scope === "submission" ? "pipeline-active" : ""}>
                  Judge
                </span>
              </div>
              <span className="execution-state-label" role="status" aria-live="polite">
                <span className={`status-dot${executeMutation.isPending ? " is-running" : ""}`} />
                {executeMutation.isPending
                  ? executeMutation.variables === "submit"
                    ? "Running all test cases"
                    : "Running sample cases"
                  : result?.kind === "judge"
                    ? `${result.value.passedCount}/${result.value.totalCount} ${result.scope === "samples" ? "sample" : "total"} cases passed`
                    : runError
                      ? "See test results"
                      : "Ready to run locally"}
              </span>
              <span title="Elapsed time on this question">
                <Clock3 size={12} /> {formatElapsed(elapsedSeconds)}
              </span>
              <span>{Math.min(Math.max(activeQuestion.timeLimitMs, 100), 10_000)} ms limit</span>
              <span>{activeQuestion.outputLimitBytes.toLocaleString("en-IN")} byte output cap</span>
              {result?.scope === "submission" && result.value.status === "ACCEPTED" && (
                <span className="accepted-label">
                  <Check size={12} /> Judge accepted
                </span>
              )}
            </div>
          </section>
        </div>
      )}
      {attemptDialogVisible && (
        <div className="attempt-warning-backdrop">
          <section
            className="attempt-warning-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-busy={attemptLaunchStatus === "starting"}
            aria-labelledby="attempt-warning-title"
            aria-describedby="attempt-warning-description"
            onKeyDown={handleAttemptDialogKeyDown}
          >
            <div
              className={`attempt-warning-icon${attemptLaunchStatus === "error" ? " is-error" : ""}`}
              aria-hidden="true"
            >
              {attemptLaunchStatus === "error" ? <CircleAlert size={19} /> : <Clock3 size={19} />}
            </div>
            <div className="attempt-warning-copy">
              <h2 id="attempt-warning-title">
                {attemptLaunchStatus === "starting"
                  ? "Starting your timer"
                  : attemptLaunchStatus === "error"
                    ? "Timer unavailable"
                    : "Start this question?"}
              </h2>
              <p id="attempt-warning-description">
                {attemptLaunchStatus === "starting"
                  ? "Loading your saved question time."
                  : attemptLaunchStatus === "error"
                    ? (attemptLaunchError ?? "The question timer could not be started.")
                    : "Time is counted only while this question workspace is open. It pauses when you leave, and the accumulated time is saved when you close or submit. Elapsed time counts toward leaderboard scoring."}
              </p>
              {attemptLaunchStatus === "error" && (
                <p>Please check your connection and try again.</p>
              )}
            </div>
            <div className="attempt-warning-actions">
              <Button
                ref={attemptCancelButtonRef}
                type="button"
                variant="ghost"
                disabled={attemptLaunchStatus === "starting"}
                onClick={leaveQuestion}
              >
                Back to questions
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={attemptLaunchStatus === "starting"}
                onClick={() => void confirmQuestionOpen(attemptLaunchStatus === "error")}
              >
                {attemptLaunchStatus === "starting"
                  ? "Starting timer…"
                  : attemptLaunchStatus === "error"
                    ? "Try again"
                    : "Start timer & open"}
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
