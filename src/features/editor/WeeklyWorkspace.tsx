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
  ArrowLeft,
  Bookmark,
  BookOpenText,
  ChevronDown,
  CircleAlert,
  Clock3,
  Code2,
  Copy,
  FlaskConical,
  LoaderCircle,
  Play,
  RotateCcw,
  Send,
  Settings2,
  SquareArrowOutUpRight,
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { useToast } from "../../components/toastContext";
import { DifficultyDots } from "../../components/ui/DifficultyDots";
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
import { getAttemptDrafts, saveAttemptDrafts } from "../../firebase/drafts";
import { getAcceptedSolution } from "../../firebase/acceptedSolutions";
import { maxAttemptDraftLength } from "../../lib/attemptDrafts";
import { copyTextToClipboard } from "../../lib/clipboard";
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
import { selectFeaturedSheet } from "../questions/sheetSelection.js";
import {
  problemBookmarkKey,
  problemBookmarksStorageKey,
  readProblemBookmarks,
  writeProblemBookmarks,
} from "../questions/bookmarks";
import { buildCompanyGroups, sheetCompanyPath } from "../questions/companyBank.js";
import { bankTrail } from "../../app/titleTrail.js";
import { usePageTitleTrail } from "../../app/titleTrailContext";
import { starterCode } from "../../lib/starterCode";
import { validateLocalJudgeCases } from "../../lib/judgeLimits";
import {
  buildFunctionProgram,
  canonicalExpectedOutput,
  encodeFunctionInput,
  starterForQuestion,
} from "../../lib/functionRunner";
import { ExecutionPanel } from "./ExecutionPanel";
import { LeetCodeDialog } from "./LeetCodeDialog";
import { pointsForDifficulty } from "../../data/companyQuestionPacks";
import type {
  AcceptedSolutionSnapshot,
  AttemptDrafts,
  CompanySheet,
  ProgrammingLanguage,
  Question,
} from "../../types/models";
import type { JudgeRequest, JudgeResponse } from "../../types/native";
import { useEditorPreferences } from "./useEditorPreferences";
import {
  clearPendingElapsed,
  draftStorageKey,
  isLegacyStdinProgram,
  loadDraft,
  loadPendingElapsed,
  preserveLegacyDraft,
  saveDraft,
  savePendingElapsed,
} from "./workspaceStorage";
import { collectDraftChanges, draftSaveIntervalMs } from "./draftSync";
import { elapsedActiveSeconds } from "./timerClock.js";
import { resolveSolvedSource } from "./acceptedSolutionRestore";

const CodeEditor = lazy(() =>
  import("./CodeEditor").then((module) => ({ default: module.CodeEditor })),
);

type ExecutionMode = "run" | "submit";
type ExecutionResult = {
  kind: "judge";
  scope: "samples" | "submission";
  sampleCount: number;
  value: JudgeResponse;
  runId: string;
  questionSlug: string;
  questionTitle: string;
} | null;
type LeetCodePrompt = {
  submissionId: string;
  slug: string;
  title: string;
};
type AttemptLaunchStatus = "starting" | "ready" | "error";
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
type RestoredSolution = {
  attemptKey: string;
  language: ProgrammingLanguage;
  sourceCode: string;
};

/** Everything a draft save needs, captured when the problem opens for this visit. */
type DraftSyncContext = {
  attemptKey: string;
  /** Changes for each problem page visit, so a save failure is reported only once per visit. */
  visitId: string;
  uid: string;
  weekId: string;
  questionId: string;
  attemptId: string;
  languages: ProgrammingLanguage[];
  hasFunctionSignature: boolean;
  /** Text Firestore holds per language, or the starter when no draft is saved. */
  baseline: AttemptDrafts;
};

function sessionElapsedMs(session: TimerSession, now = Date.now()): number {
  const sessionMs = session.startedAtMs === null ? 0 : Math.max(0, now - session.startedAtMs);
  return Math.min(maxAttemptElapsedMs, Math.max(0, Math.floor(session.accumulatedMs + sessionMs)));
}

function persistTimerSession(session: TimerSession, elapsedMs: number): Promise<void> {
  // The total stays on this device until Firestore confirms it, so a closed window can recover it.
  savePendingElapsed(session.attemptId, elapsedMs);
  return saveAttemptElapsed({
    uid: session.uid,
    weekId: session.weekId,
    questionId: session.questionId,
    language: session.language,
    elapsedMs,
  }).then(() => clearPendingElapsed(session.attemptId, elapsedMs));
}

function starterFor(question: Question, language: ProgrammingLanguage): string {
  return starterForQuestion(question, language) ?? starterCode(language);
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
  const { pushToast } = useToast();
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
  const [bookmarkedProblem, setBookmarkedProblem] = useState(false);
  const [draft, setDraft] = useState<{ key: string; code: string; dirty: boolean } | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [draftSaveState, setDraftSaveState] = useState<
    "starter" | "saving" | "saved" | "synced" | "unavailable" | "migrated" | "legacy"
  >("starter");
  // Drafts the account already holds for this problem, valid only for the attempt they name.
  const [remoteDrafts, setRemoteDrafts] = useState<{
    attemptKey: string;
    drafts: AttemptDrafts;
  } | null>(null);
  const [restoredSolution, setRestoredSolution] = useState<RestoredSolution | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [elapsedBaseMs, setElapsedBaseMs] = useState(0);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null);
  const timerSessionRef = useRef<TimerSession | null>(null);
  const flushActiveSessionRef = useRef<() => Promise<void>>(async () => undefined);
  const allowWindowCloseRef = useRef(false);
  const attemptKeyRef = useRef<string | null>(null);
  const autoStartedKeyRef = useRef<string | null>(null);
  const startAttemptRef = useRef<() => Promise<void>>(async () => undefined);
  const draftContextRef = useRef<DraftSyncContext | null>(null);
  const draftQueueRef = useRef<Promise<void>>(Promise.resolve());
  const draftNoticeVisitRef = useRef<string | null>(null);
  const draftSaveNowRef = useRef<() => Promise<void>>(async () => undefined);
  const queueDraftSaveRef = useRef<(context: DraftSyncContext) => Promise<void>>(
    async () => undefined,
  );
  const resumeTimerOnPageShowRef = useRef(false);
  const [attemptLaunch, setAttemptLaunch] = useState<AttemptLaunch | null>(null);
  const [attemptLaunchError, setAttemptLaunchError] = useState<string | null>(null);
  const [isLeavingQuestion, setIsLeavingQuestion] = useState(false);
  const [result, setResult] = useState<ExecutionResult>(null);
  const [leetcodePrompt, setLeetCodePrompt] = useState<LeetCodePrompt | null>(null);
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
  const attemptDialogRef = useRef<HTMLElement | null>(null);
  const attemptCancelButtonRef = useRef<HTMLButtonElement>(null);
  const leavingQuestionRef = useRef(false);
  const promptedSubmissionRef = useRef<string | null>(null);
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
  const currentBookmarkUid = user?.uid;
  const currentBookmarkKey = activeQuestion
    ? problemBookmarkKey(activeQuestion.weekId, activeQuestion.id)
    : null;
  useEffect(() => {
    if (!currentBookmarkUid || !currentBookmarkKey) {
      setBookmarkedProblem(false);
      return;
    }
    const refreshBookmark = () => {
      setBookmarkedProblem(readProblemBookmarks(currentBookmarkUid).includes(currentBookmarkKey));
    };
    const storageKey = problemBookmarksStorageKey(currentBookmarkUid);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) refreshBookmark();
    };
    refreshBookmark();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [currentBookmarkKey, currentBookmarkUid]);
  function toggleProblemBookmark() {
    if (!user || !activeQuestion) return;
    const key = problemBookmarkKey(activeQuestion.weekId, activeQuestion.id);
    const current = readProblemBookmarks(user.uid);
    const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
    if (!writeProblemBookmarks(user.uid, next)) {
      pushToast({
        title: "Could not save bookmark",
        message: "Local storage is unavailable on this device.",
        tone: "error",
      });
      return;
    }
    setBookmarkedProblem(next.includes(key));
  }
  async function copyStarterCode() {
    try {
      await copyTextToClipboard(starter);
      pushToast({
        title: "Starter code copied",
        message: `The ${languageLabel(language)} starter code is on your clipboard.`,
        tone: "success",
      });
    } catch {
      pushToast({
        title: "Could not copy starter code",
        message: "Clipboard access is unavailable in this workspace.",
        tone: "error",
      });
    }
  }
  attemptKeyRef.current = attemptKey;
  const remoteForAttempt = remoteDrafts?.attemptKey === attemptKey ? remoteDrafts.drafts : null;
  const restoredForAttempt = restoredSolution?.attemptKey === attemptKey ? restoredSolution : null;
  const currentAttemptLaunch = attemptLaunch?.key === attemptKey ? attemptLaunch : null;
  const attemptLaunchStatus = attemptKey ? (currentAttemptLaunch?.status ?? "starting") : null;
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
    if (!draftKey) return;
    // The solved source wins first; local and account drafts remain editable fallbacks.
    const localDraft = loadDraft(draftKey);
    const restoredCode =
      restoredForAttempt?.language === language ? restoredForAttempt.sourceCode : null;
    let savedCode = restoredCode ?? localDraft ?? remoteForAttempt?.[language] ?? null;
    let saveState: typeof draftSaveState =
      savedCode === null
        ? "starter"
        : restoredCode !== null || localDraft !== null
          ? "saved"
          : "synced";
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
  }, [
    activeQuestion?.functionSignature,
    draftKey,
    language,
    remoteForAttempt,
    restoredForAttempt,
    starter,
  ]);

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
    setLeetCodePrompt(null);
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
    const previousDrafts = draftContextRef.current;
    if (previousDrafts && previousDrafts.attemptKey !== attemptKey) {
      draftContextRef.current = null;
      void queueDraftSaveRef.current(previousDrafts);
    }
    setActiveAttemptId(null);
    setElapsedBaseMs(0);
    setTimerStartedAt(null);
    setAttemptLaunchError(null);
    setIsLeavingQuestion(false);
    setRestoredSolution(null);
    leavingQuestionRef.current = false;
    setDraftNotice(null);
    if (!attemptKey) {
      setAttemptLaunch(null);
      return;
    }
    setAttemptLaunch({ key: attemptKey, status: "starting" });
  }, [attemptKey]);

  useEffect(() => {
    // StrictMode runs effects twice on mount; one load per problem key.
    if (autoStartedKeyRef.current === attemptKey) return;
    autoStartedKeyRef.current = attemptKey;
    if (attemptKey) void startAttemptRef.current();
  }, [attemptKey]);

  useEffect(() => {
    if (!attemptDialogVisible) return;
    if (attemptLaunchStatus === "starting" || isLeavingQuestion) {
      attemptDialogRef.current?.focus();
    } else {
      attemptCancelButtonRef.current?.focus();
    }
  }, [attemptDialogVisible, attemptLaunchStatus, isLeavingQuestion]);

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
      void draftSaveNowRef.current();
      const session = timerSessionRef.current;
      if (!session || session.startedAtMs === null) return;
      const elapsedMs = sessionElapsedMs(session);
      timerSessionRef.current = { ...session, accumulatedMs: elapsedMs, startedAtMs: null };
      void persistTimerSession(session, elapsedMs)
        .then(() =>
          Promise.all([
            queryClient.invalidateQueries({
              queryKey: weeklyQuestionKeys.myAttempts(session.uid),
            }),
            queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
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
        // Draft saves never hold the window open; only the timer save can keep it open.
        const draftSave = draftSaveNowRef.current();
        try {
          await flushActiveSessionRef.current();
          await draftSave;
          allowWindowCloseRef.current = true;
          await appWindow.close();
        } catch (error) {
          setRunError(
            error instanceof Error
              ? `The problem timer could not be saved, so the app stayed open: ${error.message}`
              : "The problem timer could not be saved, so the app stayed open.",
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

  // Every draft save goes through one queue, so each write diffs against what the previous write
  // left behind. A failed save never reaches the editor: it shows one notice per visit.
  function draftCodeFor(context: DraftSyncContext, language: ProgrammingLanguage): string | null {
    const key = draftStorageKey(context.uid, context.weekId, context.questionId, language);
    const latest = draftRef.current;
    if (latest?.key === key) return latest.code;
    return loadDraft(key);
  }

  function noticeDraftSyncFailure(context: DraftSyncContext) {
    // A save for a problem the learner has already left is not shown on the problem now open.
    if (context.attemptKey !== attemptKeyRef.current) return;
    if (draftNoticeVisitRef.current === context.visitId) return;
    draftNoticeVisitRef.current = context.visitId;
    setDraftNotice("Code could not be saved to your account. It is still kept on this device.");
  }

  function queueDraftSave(context: DraftSyncContext): Promise<void> {
    const write = async () => {
      const { changes, oversize } = collectDraftChanges({
        languages: context.languages,
        baseline: context.baseline,
        codeFor: (language) => draftCodeFor(context, language),
        isLegacy: (language, code) =>
          context.hasFunctionSignature && isLegacyStdinProgram(code, language),
        maxLength: maxAttemptDraftLength,
      });
      const changedLanguages = Object.keys(changes) as ProgrammingLanguage[];
      if (changedLanguages.length > 0) {
        try {
          await saveAttemptDrafts({
            uid: context.uid,
            attemptId: context.attemptId,
            drafts: changes,
          });
          for (const language of changedLanguages) context.baseline[language] = changes[language];
        } catch {
          noticeDraftSyncFailure(context);
        }
      }
      if (oversize.length > 0) noticeDraftSyncFailure(context);
    };
    const queued = draftQueueRef.current.then(write).catch(() => noticeDraftSyncFailure(context));
    draftQueueRef.current = queued;
    return queued;
  }

  function saveDraftsNow(): Promise<void> {
    const context = draftContextRef.current;
    return context ? queueDraftSave(context) : Promise.resolve();
  }
  draftSaveNowRef.current = saveDraftsNow;
  queueDraftSaveRef.current = queueDraftSave;

  useEffect(() => {
    if (!attemptReady) return;
    const interval = window.setInterval(() => void draftSaveNowRef.current(), draftSaveIntervalMs);
    return () => window.clearInterval(interval);
  }, [attemptReady]);

  useEffect(() => {
    // beforeunload saves the running total without stopping the timer, because another listener
    // may still cancel the unload. Each save carries an absolute total, so a later pagehide
    // save repeats it harmlessly.
    function keepTotalBeforeUnload() {
      const session = timerSessionRef.current;
      if (session && session.startedAtMs !== null) {
        void persistTimerSession(session, sessionElapsedMs(session)).catch(() => {
          // The browser may already be closing the page; the pending copy keeps the total.
        });
      }
    }
    // pagehide stops the running segment once, so later saves cannot count it again, then saves.
    function stopTimerWhenPageHides() {
      const session = timerSessionRef.current;
      if (session && session.startedAtMs !== null) {
        const elapsedMs = sessionElapsedMs(session);
        timerSessionRef.current = { ...session, accumulatedMs: elapsedMs, startedAtMs: null };
        resumeTimerOnPageShowRef.current = true;
        void persistTimerSession(session, elapsedMs).catch(() => {
          // The browser may already be closing the page; the pending copy keeps the total.
        });
      }
      void draftSaveNowRef.current();
    }
    // A page restored from the back-forward cache resumes timing from the moment it returns.
    function resumeTimerWhenPageShows(event: PageTransitionEvent) {
      if (!event.persisted || !resumeTimerOnPageShowRef.current) return;
      resumeTimerOnPageShowRef.current = false;
      const session = timerSessionRef.current;
      if (!session) return;
      const now = Date.now();
      timerSessionRef.current = { ...session, startedAtMs: now };
      setElapsedBaseMs(session.accumulatedMs);
      setTimerStartedAt(now);
      setTimerNow(now);
    }
    window.addEventListener("beforeunload", keepTotalBeforeUnload);
    window.addEventListener("pagehide", stopTimerWhenPageHides);
    window.addEventListener("pageshow", resumeTimerWhenPageShows);
    return () => {
      window.removeEventListener("beforeunload", keepTotalBeforeUnload);
      window.removeEventListener("pagehide", stopTimerWhenPageHides);
      window.removeEventListener("pageshow", resumeTimerWhenPageShows);
    };
  }, []);

  function updateSourceCode(code: string) {
    if (restoredForAttempt?.language === language) setRestoredSolution(null);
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
          queryKey: weeklyQuestionKeys.myAttempts(session.uid),
        }),
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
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
        throw new Error("Confirm that you want to start this problem before running code.");
      }
      if (!isTauri()) throw new Error("Run and judging are available in the Tauri desktop app.");
      if (!activeQuestion) throw new Error("Choose a published problem first.");
      const submittedLanguage = language;
      const submittedSourceCode = sourceCode;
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
          throw new Error("No sample or judge tests are configured for this problem yet.");
        }
      }
      const signature = activeQuestion.functionSignature;
      const testCases = rawTestCases.map((testCase) =>
        signature
          ? {
              ...testCase,
              input: encodeFunctionInput(testCase.input, signature),
              expectedOutput: canonicalExpectedOutput(testCase.expectedOutput, signature),
              comparisonStrategy:
                signature.mode === "raw"
                  ? ("raw" as const)
                  : (activeQuestion.comparisonStrategy ?? "json"),
              resultType: signature.returnType,
            }
          : { ...testCase, comparisonStrategy: "raw" as const },
      );
      const caseLimitErrors = validateLocalJudgeCases(testCases);
      if (caseLimitErrors.length) throw new Error(caseLimitErrors[0]);

      const runId = crypto.randomUUID();
      setActiveRunId(runId);
      let response: JudgeResponse;
      try {
        response = await invoke<JudgeResponse>("judge_submission", {
          request: {
            runId,
            language: submittedLanguage,
            sourceCode: signature
              ? buildFunctionProgram(submittedSourceCode, signature, submittedLanguage)
              : submittedSourceCode,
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
            language: submittedLanguage,
            sourceCode: submittedSourceCode,
            status: response.status,
            runtimeMs: response.runtimeMs,
            elapsedMs,
            score: Math.floor(
              (pointsForDifficulty(activeQuestion.difficulty) * response.passedCount) /
                Math.max(1, response.totalCount),
            ),
            failedTests: response.failedTests,
            passedTests: response.passedCount,
            totalTests: response.totalCount,
          });
          void queryClient.invalidateQueries({
            queryKey: ["profile-activity", user.uid],
          });
          const session = timerSessionRef.current ?? {
            key: `${user.uid}~${activeQuestion.weekId}~${activeQuestion.id}`,
            uid: user.uid,
            weekId: activeQuestion.weekId,
            questionId: activeQuestion.id,
            attemptId,
            accumulatedMs: elapsedMs,
            startedAtMs: null,
            language: submittedLanguage,
          };
          const continuedElapsedMs = Math.max(elapsedMs, sessionElapsedMs(session));
          const accepted = response.status === "ACCEPTED";
          const nextStartedAt = accepted ? null : Date.now();
          timerSessionRef.current = {
            ...session,
            accumulatedMs: accepted ? elapsedMs : continuedElapsedMs,
            startedAtMs: nextStartedAt,
            language: submittedLanguage,
          };
          setElapsedBaseMs(accepted ? elapsedMs : continuedElapsedMs);
          setTimerStartedAt(nextStartedAt);
          await queryClient.invalidateQueries({
            queryKey: weeklyQuestionKeys.myAttempts(user.uid),
          });
          await queryClient.invalidateQueries({
            queryKey: ["leaderboard"],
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
        runId,
        questionSlug: activeQuestion.slug,
        questionTitle: activeQuestion.title,
      };
    },
    onMutate: () => {
      setRunError(null);
      setResult(null);
    },
    onSuccess: (response) => {
      setResult(response);
      if (
        response.scope === "submission" &&
        response.value.status === "ACCEPTED" &&
        promptedSubmissionRef.current !== response.runId
      ) {
        promptedSubmissionRef.current = response.runId;
        setLeetCodePrompt({
          submissionId: response.runId,
          slug: response.questionSlug,
          title: response.questionTitle,
        });
      }
    },
    onError: (error: Error) => setRunError(error.message),
  });

  async function leaveQuestion() {
    if (leavingQuestionRef.current) return;
    leavingQuestionRef.current = true;
    setIsLeavingQuestion(true);
    const draftSave = saveDraftsNow();
    try {
      await flushActiveSession();
      await draftSave;
      const weekId = activeWeek?.id ?? routeWeekId;
      navigate(sheetCompanyPath(bankGroups, weekId) ?? "/questions", { replace: true });
    } catch (error) {
      setRunError(error instanceof Error ? error.message : "Could not save problem time.");
    } finally {
      leavingQuestionRef.current = false;
      setIsLeavingQuestion(false);
    }
  }

  async function confirmQuestionOpen() {
    // No leave check: the auto-start closure is stale in the commit that opens a new problem.
    if (!attemptKey || !attemptUserId || !attemptWeekId || !attemptQuestionId || !activeQuestion) {
      return;
    }

    setAttemptLaunchError(null);
    setAttemptLaunch({ key: attemptKey, status: "starting" });
    try {
      const attemptId = deterministicAttemptId(attemptUserId, attemptWeekId, attemptQuestionId);
      const [attempt, currentDrafts] = await Promise.all([
        getAttempt({
          uid: attemptUserId,
          weekId: attemptWeekId,
          questionId: attemptQuestionId,
        }),
        getAttemptDrafts({ uid: attemptUserId, attemptId }),
      ]);
      // The learner may have left this problem while its saved progress was loading.
      if (attemptKeyRef.current !== attemptKey) return;
      let draftAttemptId = attempt?.status === "solved" && attempt.id ? attempt.id : attemptId;
      let savedDrafts = currentDrafts;
      let draftLoadNotice: string | null = null;
      if (draftAttemptId !== attemptId) {
        try {
          const solvedDrafts = await getAttemptDrafts({
            uid: attemptUserId,
            attemptId: draftAttemptId,
          });
          if (attemptKeyRef.current !== attemptKey) return;
          // Prefer the solved copy, while retaining current-sheet drafts for missing languages.
          savedDrafts = { ...currentDrafts, ...solvedDrafts };
        } catch {
          draftAttemptId = attemptId;
          draftLoadNotice =
            "The saved solution from the linked company sheet could not be loaded. Showing this sheet’s draft instead.";
        }
      }
      let acceptedSnapshot: AcceptedSolutionSnapshot | null = null;
      if (attempt?.status === "solved" && attempt.lastSubmissionId) {
        try {
          acceptedSnapshot = await getAcceptedSolution({
            uid: attemptUserId,
            submissionId: attempt.lastSubmissionId,
          });
        } catch {
          draftLoadNotice ??=
            "The accepted source could not be loaded. Showing the saved code draft instead.";
        }
        if (attemptKeyRef.current !== attemptKey) return;
      }
      const solutionSource = resolveSolvedSource(attempt, acceptedSnapshot, savedDrafts);
      const solutionToRestore = solutionSource ? { attemptKey, ...solutionSource } : null;
      if (solutionSource) setLanguage(solutionSource.language);
      const storedElapsedMs = elapsedMsForAttempt(attempt);
      // A total left by a window that closed before its save landed wins if it is larger.
      const accumulatedMs = Math.max(storedElapsedMs, loadPendingElapsed(attemptId) ?? 0);
      clearPendingElapsed(attemptId, storedElapsedMs);
      const startedAtMs = attempt?.status === "solved" ? null : Date.now();
      timerSessionRef.current = {
        key: attemptKey,
        uid: attemptUserId,
        weekId: attemptWeekId,
        questionId: attemptQuestionId,
        attemptId,
        accumulatedMs,
        startedAtMs,
        language: solutionSource?.language ?? language,
      };
      const baseline: AttemptDrafts = {};
      for (const allowed of activeQuestion.allowedLanguages) {
        baseline[allowed] = savedDrafts[allowed] ?? starterFor(activeQuestion, allowed);
      }
      draftContextRef.current = {
        attemptKey,
        visitId: crypto.randomUUID(),
        uid: attemptUserId,
        weekId: attemptWeekId,
        questionId: attemptQuestionId,
        // Draft edits for a linked solved sheet belong to this sheet's new workspace copy.
        // The immutable accepted snapshot remains attached to the original submission.
        attemptId,
        languages: [...activeQuestion.allowedLanguages],
        hasFunctionSignature: Boolean(activeQuestion.functionSignature),
        baseline,
      };
      setRestoredSolution(solutionToRestore);
      setRemoteDrafts({ attemptKey, drafts: savedDrafts });
      setDraftNotice(draftLoadNotice);
      setActiveAttemptId(attemptId);
      setElapsedBaseMs(accumulatedMs);
      setTimerStartedAt(startedAtMs);
      setTimerNow(Date.now());
      setAttemptLaunch({ key: attemptKey, status: "ready" });
    } catch (error) {
      setAttemptLaunchError(
        error instanceof Error
          ? `The timer could not be started: ${error.message}`
          : "Problem progress could not be loaded.",
      );
      setAttemptLaunch({ key: attemptKey, status: "error" });
    }
  }
  startAttemptRef.current = confirmQuestionOpen;

  function handleAttemptDialogKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      if (attemptLaunchStatus !== "starting" && !isLeavingQuestion) {
        void leaveQuestion();
      }
      return;
    }
    if (event.key !== "Tab") return;

    const buttons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
    const first = buttons.item(0);
    const last = buttons.item(buttons.length - 1);
    if (!first || !last) {
      event.preventDefault();
      event.currentTarget.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleLanguage(value: string) {
    const nextLanguage = value as ProgrammingLanguage;
    setLanguage(nextLanguage);
    saveDefaultLanguage(nextLanguage);
  }

  const queryError = weeksQuery.error ?? questionsQuery.error ?? accessibleWeekQuery.error;
  const showCodingWorkspace = Boolean(activeQuestion && activeWeek && attemptReady);
  const trailTitle = routeQuestionId ? (activeQuestion?.title ?? "Problem") : "Workspace";
  usePageTitleTrail(
    activeWeek
      ? bankTrail({ company: activeWeek.company, companyPath: companyLink, title: trailTitle })
      : null,
  );

  return (
    <div className="workspace-page">
      {!showCodingWorkspace && (
        <div className="workspace-page-heading">
          <PageHeading
            title={activeWeek ? activeWeek.title : "Workspace"}
            description={
              activeWeek
                ? activeWeek.description
                : "Choose a company interview sheet and solve at your own pace."
            }
          />
        </div>
      )}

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
          <span className="context-signal" /> Loading the Problems Bank…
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
            description="The Problems Bank has no published sets yet. Ask an administrator to add an interview set."
            action={
              <Link className="text-action" to="/questions">
                Browse the Problems Bank <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {activeWeek && questionsQuery.isPending && (
        <div className="workspace-loading">
          <span className="context-signal" /> Loading this sheet’s problems…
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
                Return to the Problems Bank <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {routeQuestionId && activeWeek && questionsQuery.isSuccess && questions.length === 0 && (
        <div className="workspace-empty-wrap">
          <EmptyState
            icon={<BookOpenText size={21} />}
            title="This problem is unavailable"
            description="The problem may have been unpublished or removed from this company sheet."
            action={
              <Link className="text-action" to={companyLink}>
                Return to this sheet <SquareArrowOutUpRight size={13} />
              </Link>
            }
          />
        </div>
      )}
      {routeQuestionId &&
        activeWeek &&
        questionsQuery.isSuccess &&
        questions.length > 0 &&
        !activeQuestion && (
          <div className="workspace-empty-wrap">
            <EmptyState
              icon={<BookOpenText size={21} />}
              title="This problem is no longer available"
              description="It may have been removed from this company sheet. No other problem was opened."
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
            title="No problems published in this sheet"
            description="Only published problems are available to solve. Check the problem’s Published status in Admin → Problems."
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
          <aside ref={problemPanelRef} className="problem-panel" aria-label="Problem statement">
            <div className="problem-content">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="problem-back-button"
                disabled={isLeavingQuestion}
                aria-busy={isLeavingQuestion}
                onClick={() => void leaveQuestion()}
              >
                {isLeavingQuestion ? (
                  <LoaderCircle className="attempt-warning-spinner" size={14} aria-hidden="true" />
                ) : (
                  <ArrowLeft size={14} aria-hidden="true" />
                )}
                {isLeavingQuestion
                  ? "Saving & returning…"
                  : `Back to ${activeWeek.company} problem sheet`}
              </Button>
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
                <DifficultyDots difficulty={activeQuestion.difficulty} />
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
            aria-label="Resize problem panel"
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
                            : draftSaveState === "synced"
                              ? "Restored from your account"
                              : "Starter code"}
                </span>
              </div>
              <div className="editor-toolbar-actions">
                <Button
                  variant="ghost"
                  size="iconSm"
                  disabled={!activeQuestion || !user}
                  onClick={toggleProblemBookmark}
                  aria-pressed={bookmarkedProblem}
                  aria-label={bookmarkedProblem ? "Remove bookmark" : "Bookmark problem"}
                  title={bookmarkedProblem ? "Remove bookmark" : "Save problem"}
                >
                  <Bookmark
                    size={14}
                    fill={bookmarkedProblem ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </Button>
                <span className="elapsed-timer" title="Time spent on this problem">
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
                <Button
                  variant="ghost"
                  size="iconSm"
                  disabled={!activeQuestion}
                  onClick={() => void copyStarterCode()}
                  aria-label="Copy starter code"
                  title="Copy starter code"
                >
                  <Copy size={14} aria-hidden="true" />
                </Button>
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
                  variant="success"
                  size="iconSm"
                  disabled={
                    executeMutation.isPending ||
                    !attemptReady ||
                    !isTauri() ||
                    !selectedCompiler?.available ||
                    !draftLoaded ||
                    activeQuestion.examples.length === 0
                  }
                  onClick={() => executeMutation.mutate("run")}
                  aria-label="Run"
                  title="Run"
                >
                  <Play size={14} aria-hidden="true" />
                </Button>
                <Button
                  variant="info"
                  size="iconSm"
                  disabled={
                    executeMutation.isPending ||
                    !attemptReady ||
                    !isTauri() ||
                    !selectedCompiler?.available ||
                    !draftLoaded
                  }
                  onClick={() => executeMutation.mutate("submit")}
                  aria-label="Submit"
                  title="Submit"
                >
                  <Send size={14} aria-hidden="true" />
                </Button>
                <Button
                  variant="warning"
                  size="iconSm"
                  disabled={!draftLoaded}
                  onClick={() => {
                    if (
                      !window.confirm("Reset this language draft to the problem’s starter code?")
                    ) {
                      return;
                    }
                    updateSourceCode(starter);
                  }}
                  aria-label="Reset"
                  title="Reset"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
            {draftNotice && (
              <div className="compiler-warning" role="status">
                <CircleAlert size={14} /> {draftNotice}
              </div>
            )}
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
          </section>
        </div>
      )}
      {attemptDialogVisible && (
        <div className="attempt-warning-backdrop">
          <section
            ref={attemptDialogRef}
            className="attempt-warning-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-busy={attemptLaunchStatus === "starting" || isLeavingQuestion}
            aria-labelledby="attempt-warning-title"
            aria-describedby="attempt-warning-description"
            tabIndex={-1}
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
                {isLeavingQuestion
                  ? "Returning to company sheet"
                  : attemptLaunchStatus === "error"
                    ? "Timer unavailable"
                    : "Starting timer…"}
              </h2>
              <p id="attempt-warning-description" aria-live="polite" aria-atomic="true">
                {isLeavingQuestion
                  ? "Saving your active time and latest code before returning to the sheet."
                  : attemptLaunchStatus === "error"
                    ? (attemptLaunchError ?? "The problem timer could not be started.")
                    : null}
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
                disabled={attemptLaunchStatus === "starting" || isLeavingQuestion}
                aria-busy={isLeavingQuestion}
                onClick={() => void leaveQuestion()}
              >
                {isLeavingQuestion && (
                  <LoaderCircle className="attempt-warning-spinner" size={14} aria-hidden="true" />
                )}
                {isLeavingQuestion ? "Saving & returning…" : "Back to problems"}
              </Button>
              {attemptLaunchStatus === "error" && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={isLeavingQuestion}
                  onClick={() => void confirmQuestionOpen()}
                >
                  Try again
                </Button>
              )}
            </div>
            {(attemptLaunchStatus === "starting" || isLeavingQuestion) && (
              <div
                className="attempt-warning-progress"
                role="progressbar"
                aria-label={isLeavingQuestion ? "Saving before returning" : "Opening problem"}
              />
            )}
          </section>
        </div>
      )}
      {leetcodePrompt && (
        <LeetCodeDialog
          key={leetcodePrompt.submissionId}
          slug={leetcodePrompt.slug}
          title={leetcodePrompt.title}
          sourceCode={sourceCode}
          onClose={() => setLeetCodePrompt(null)}
        />
      )}
    </div>
  );
}
