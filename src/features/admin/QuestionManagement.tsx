import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArrowDown, ArrowUp, Copy, FilePlus2, Plus, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  createJudgeTest,
  createQuestion,
  deleteJudgeTest,
  deleteQuestionSafely,
  duplicateQuestion,
  listAdminQuestions,
  listAdminCompanySheets,
  listJudgeTests,
  reorderJudgeTests,
  reorderQuestions,
  updateJudgeTest,
  updateQuestion,
  type AdminTestInput,
  type NewQuestionInput,
} from "../../firebase/admin";
import type {
  Difficulty,
  ProgrammingLanguage,
  Question,
  QuestionExample,
  TestCase,
  CompanySheet,
} from "../../types/models";
import { validateLocalJudgeCases } from "../../lib/judgeLimits";
import { javaStarterCode, starterCode, type JavaStarterTemplate } from "../../lib/starterCode";
import { MarkdownEditor } from "./MarkdownEditor";

const languageOptions: { value: ProgrammingLanguage; label: string }[] = [
  { value: "python", label: "Python" },
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript / Node.js" },
  { value: "rust", label: "Rust" },
];

interface QuestionDraft {
  title: string;
  slug: string;
  difficulty: Difficulty;
  topics: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: QuestionExample[];
  starterCode: Partial<Record<ProgrammingLanguage, string>>;
  allowedLanguages: ProgrammingLanguage[];
  order: string;
  points: string;
  timeLimitMs: string;
  outputLimitBytes: string;
  published: boolean;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function starterCodeWithDefaults(
  existing: Partial<Record<ProgrammingLanguage, string>> = {},
): Partial<Record<ProgrammingLanguage, string>> {
  return Object.fromEntries(
    languageOptions.map(({ value }) => [
      value,
      existing[value]?.trim() ? existing[value] : starterCode(value),
    ]),
  ) as Partial<Record<ProgrammingLanguage, string>>;
}

function draftFrom(question: Question | null): QuestionDraft {
  return {
    title: question?.title ?? "",
    slug: question?.slug ?? "",
    difficulty: question?.difficulty ?? "medium",
    topics: question?.topics.join(", ") ?? "",
    description: question?.description ?? "",
    inputFormat: question?.inputFormat ?? "",
    outputFormat: question?.outputFormat ?? "",
    constraints: question?.constraints.join("\n") ?? "",
    examples: question?.examples.map((example) => ({ ...example })) ?? [],
    starterCode: starterCodeWithDefaults(question?.starterCode),
    allowedLanguages: [...(question?.allowedLanguages ?? ["python"])],
    order: String(question?.order ?? 1),
    points: String(question?.points ?? 100),
    timeLimitMs: String(question?.timeLimitMs ?? 2000),
    outputLimitBytes: String(question?.outputLimitBytes ?? 65536),
    published: question?.published ?? false,
  };
}

function toQuestionInput(weekId: string, draft: QuestionDraft): NewQuestionInput {
  return {
    weekId,
    title: draft.title.trim(),
    slug: draft.slug.trim(),
    difficulty: draft.difficulty,
    topics: draft.topics
      .split(",")
      .map((topic) => topic.trim())
      .filter(Boolean)
      .slice(0, 16),
    description: draft.description.trim(),
    inputFormat: draft.inputFormat.trim(),
    outputFormat: draft.outputFormat.trim(),
    constraints: draft.constraints
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 32),
    examples: draft.examples,
    starterCode: draft.starterCode,
    allowedLanguages: draft.allowedLanguages,
    order: Number(draft.order),
    points: Number(draft.points),
    timeLimitMs: Number(draft.timeLimitMs),
    outputLimitBytes: Number(draft.outputLimitBytes),
    published: draft.published,
  };
}

function validateQuestion(draft: QuestionDraft, judgeTests: TestCase[]): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push("Add a problem title.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug.trim()))
    errors.push("Use a URL-safe slug (lowercase letters, numbers, and hyphens).");
  if (!draft.description.trim()) errors.push("Add a problem statement.");
  if (!draft.allowedLanguages.length) errors.push("Choose at least one language.");
  if (!judgeTests.length) errors.push("Add at least one judge test.");
  errors.push(...validateLocalJudgeCases([...draft.examples, ...judgeTests]));
  const missing = draft.allowedLanguages.filter((language) => !draft.starterCode[language]?.trim());
  if (missing.length)
    errors.push(
      `Add starter code for ${missing.map((language) => languageOptions.find((item) => item.value === language)?.label ?? language).join(", ")}.`,
    );
  if (!Number.isInteger(Number(draft.order)) || Number(draft.order) < 1)
    errors.push("Problem order must be a positive integer.");
  if (
    !Number.isInteger(Number(draft.points)) ||
    Number(draft.points) < 0 ||
    Number(draft.points) > 100000
  )
    errors.push("Points must be between 0 and 100,000.");
  if (
    !Number.isInteger(Number(draft.timeLimitMs)) ||
    Number(draft.timeLimitMs) < 50 ||
    Number(draft.timeLimitMs) > 30000
  )
    errors.push("Time limit must be between 50 and 30,000 ms.");
  if (
    !Number.isInteger(Number(draft.outputLimitBytes)) ||
    Number(draft.outputLimitBytes) < 1 ||
    Number(draft.outputLimitBytes) > 1048576
  )
    errors.push("Output limit must be between 1 byte and 1 MiB.");
  if (draft.examples.length > 20) errors.push("A problem can have at most 20 sample tests.");
  return errors;
}

function InlineConfirm({
  label,
  prompt,
  onConfirm,
}: {
  label: ReactNode;
  prompt: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return open ? (
    <span className="admin-confirm-inline" role="alertdialog" aria-label={prompt}>
      <span>{prompt}</span>
      <Button
        type="button"
        size="sm"
        variant="destructive"
        onClick={() => {
          onConfirm();
          setOpen(false);
        }}
      >
        Confirm
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
        Cancel
      </Button>
    </span>
  ) : (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      title={prompt}
      aria-label={typeof label === "string" ? undefined : prompt}
      onClick={() => setOpen(true)}
    >
      {label}
    </Button>
  );
}

export function QuestionManagement() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const weeksQuery = useQuery({
    queryKey: ["admin-company-sheets"],
    queryFn: listAdminCompanySheets,
    staleTime: 30_000,
  });
  const [weekId, setWeekId] = useState("");
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  useEffect(() => {
    if (!weekId && weeksQuery.data?.[0]) setWeekId(weeksQuery.data[0].id);
  }, [weekId, weeksQuery.data]);

  const questionsQuery = useQuery({
    queryKey: ["admin-questions", weekId],
    queryFn: () => listAdminQuestions(weekId),
    enabled: Boolean(weekId),
    staleTime: 20_000,
  });
  const selected = questionsQuery.data?.find((question) => question.id === questionId) ?? null;
  const judgeTestsQuery = useQuery({
    queryKey: ["admin-judge-tests", weekId, selected?.id],
    queryFn: () => listJudgeTests(weekId, selected!.id),
    enabled: Boolean(selected),
    staleTime: 10_000,
  });
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-questions", weekId] }),
      queryClient.invalidateQueries({ queryKey: ["questions"] }),
      queryClient.invalidateQueries({ queryKey: ["company-sheets-catalog"] }),
    ]);
  };
  const saveMutation = useMutation({
    mutationFn: async ({ id, input }: { id: string | null; input: NewQuestionInput }) => {
      if (!user) throw new Error("Your administrator session has expired. Sign in again.");
      if (id) {
        await updateQuestion(weekId, id, input, user.uid);
        return id;
      }
      return createQuestion(input, user.uid);
    },
    onSuccess: async (id) => {
      setQuestionId(id);
      await invalidate();
    },
  });
  const duplicateMutation = useMutation({
    mutationFn: (id: string) => duplicateQuestion(weekId, id, user!.uid),
    onSuccess: async (id) => {
      setQuestionId(id);
      await invalidate();
    },
  });
  const reorderMutation = useMutation({
    mutationFn: ({ first, second }: { first: Question; second: Question }) =>
      reorderQuestions(weekId, first, second, user!.uid),
    onSuccess: invalidate,
  });
  const archiveMutation = useMutation({
    mutationFn: ({ question, archived }: { question: Question; archived: boolean }) =>
      updateQuestion(
        weekId,
        question.id,
        { archived, published: archived ? false : question.published },
        user!.uid,
      ),
    onSuccess: invalidate,
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteQuestionSafely(weekId, id, user!.uid),
    onSuccess: async (_, id) => {
      setQuestionId((current) => (current === id ? null : current));
      await invalidate();
    },
  });

  function moveQuestion(index: number, direction: -1 | 1) {
    const items = questionsQuery.data ?? [];
    const other = items[index + direction];
    if (!other) return;
    reorderMutation.mutate({ first: items[index], second: other });
  }

  if (weeksQuery.isPending)
    return (
      <div className="loading-row" role="status">
        Loading company sheets…
      </div>
    );
  if (weeksQuery.isError)
    return <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />;
  const weeks: CompanySheet[] = weeksQuery.data ?? [];

  return (
    <section className="admin-management" aria-labelledby="questions-title">
      <header className="admin-management-heading">
        <div>
          <h2 id="questions-title">Problems</h2>
          <p>Edit statements, language templates, public samples, and local-judge cases.</p>
        </div>
        <label className="admin-week-picker">
          <span>Company sheet</span>
          <select
            value={weekId}
            onChange={(event) => {
              setWeekId(event.target.value);
              setQuestionId(null);
            }}
          >
            {weeks.map((week) => (
              <option key={week.id} value={week.id}>
                {week.company} · {week.title}
              </option>
            ))}
          </select>
        </label>
      </header>
      {!weeks.length ? (
        <p className="admin-list-hint">Create a company sheet before adding problems.</p>
      ) : (
        <div className="admin-split-view admin-question-split">
          <div className="admin-record-list" aria-label="Problems in selected company sheet">
            <Button
              type="button"
              size="sm"
              variant="primary"
              className="admin-new-record"
              onClick={() => setQuestionId(null)}
            >
              <Plus size={14} /> New problem
            </Button>
            {questionsQuery.isPending ? (
              <p className="admin-list-hint" role="status">
                Loading problems…
              </p>
            ) : null}
            {questionsQuery.isError && (
              <ErrorState
                error={questionsQuery.error}
                retry={() => void questionsQuery.refetch()}
              />
            )}
            {(questionsQuery.data ?? []).map((question, index) => (
              <article
                className={`admin-record${questionId === question.id ? " selected" : ""}`}
                key={question.id}
              >
                <button
                  type="button"
                  className="admin-record-main"
                  onClick={() => setQuestionId(question.id)}
                  aria-current={questionId === question.id ? "true" : undefined}
                >
                  <span className="admin-record-title">
                    {String(question.order).padStart(2, "0")} · {question.title}
                  </span>
                  <span className="admin-record-subtitle">
                    {question.difficulty} · {question.slug}
                  </span>
                  <Badge
                    tone={question.archived ? "default" : question.published ? "strong" : "quiet"}
                  >
                    {question.archived ? "Archived" : question.published ? "Published" : "Draft"}
                  </Badge>
                </button>
                <div className="admin-record-actions">
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Move problem up"
                    aria-label={`Move ${question.title} up`}
                    disabled={index === 0 || reorderMutation.isPending}
                    onClick={() => moveQuestion(index, -1)}
                  >
                    <ArrowUp size={13} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Move problem down"
                    aria-label={`Move ${question.title} down`}
                    disabled={
                      index === (questionsQuery.data?.length ?? 0) - 1 || reorderMutation.isPending
                    }
                    onClick={() => moveQuestion(index, 1)}
                  >
                    <ArrowDown size={13} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Duplicate problem"
                    aria-label={`Duplicate ${question.title}`}
                    disabled={duplicateMutation.isPending}
                    onClick={() => duplicateMutation.mutate(question.id)}
                  >
                    <Copy size={13} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title={question.archived ? "Restore problem" : "Archive problem"}
                    aria-label={
                      question.archived ? `Restore ${question.title}` : `Archive ${question.title}`
                    }
                    onClick={() =>
                      archiveMutation.mutate({ question, archived: !question.archived })
                    }
                  >
                    <Archive size={13} />
                  </Button>
                  <InlineConfirm
                    label={<Trash2 size={13} />}
                    prompt={`Delete “${question.title}”?`}
                    onConfirm={() => {
                      setActionError(null);
                      deleteMutation.mutate(question.id, {
                        onError: (error) => setActionError(error.message),
                      });
                    }}
                  />
                </div>
              </article>
            ))}
            {questionsQuery.isSuccess && !questionsQuery.data.length && (
              <p className="admin-list-hint">
                No problems for this sheet yet. Add one to begin the interview set.
              </p>
            )}
          </div>
          <div className="admin-editor-panel">
            <QuestionEditor
              key={`${weekId}:${selected?.id ?? "new"}`}
              weekId={weekId}
              week={weeks.find((week) => week.id === weekId) ?? null}
              question={selected}
              judgeTests={judgeTestsQuery.data ?? []}
              isJudgeTestsLoaded={judgeTestsQuery.isSuccess}
              busy={saveMutation.isPending}
              onSave={(input) => saveMutation.mutateAsync({ id: selected?.id ?? null, input })}
            />
            {selected && <JudgeTestsManager weekId={weekId} question={selected} />}
            {saveMutation.isError && (
              <p className="admin-form-error" role="alert">
                {saveMutation.error.message}
              </p>
            )}
            {duplicateMutation.isError && (
              <p className="admin-form-error" role="alert">
                {duplicateMutation.error.message}
              </p>
            )}
            {reorderMutation.isError && (
              <p className="admin-form-error" role="alert">
                {reorderMutation.error.message}
              </p>
            )}
            {archiveMutation.isError && (
              <p className="admin-form-error" role="alert">
                {archiveMutation.error.message}
              </p>
            )}
            {deleteMutation.isError && (
              <p className="admin-form-error" role="alert">
                {deleteMutation.error.message}
              </p>
            )}
            {actionError && (
              <p className="admin-form-error" role="alert">
                {actionError}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function QuestionEditor({
  weekId,
  week,
  question,
  judgeTests,
  isJudgeTestsLoaded,
  busy,
  onSave,
}: {
  weekId: string;
  week: CompanySheet | null;
  question: Question | null;
  judgeTests: TestCase[];
  isJudgeTestsLoaded: boolean;
  busy: boolean;
  onSave: (input: NewQuestionInput) => Promise<string | void>;
}) {
  const [draft, setDraft] = useState(() => draftFrom(question));
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [starterCodeLanguage, setStarterCodeLanguage] = useState<ProgrammingLanguage | null>(null);
  const starterCodeDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = starterCodeDialogRef.current;
    if (starterCodeLanguage && dialog && !dialog.open) dialog.showModal();
  }, [starterCodeLanguage]);

  function closeStarterCodeDialog() {
    const dialog = starterCodeDialogRef.current;
    if (dialog?.open) dialog.close();
    setStarterCodeLanguage(null);
  }

  function update<K extends keyof QuestionDraft>(key: K, value: QuestionDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save(publish = draft.published) {
    setError(null);
    setMessage(null);
    setValidationErrors([]);
    if (!week) {
      setError("Choose a company sheet before saving a problem.");
      return;
    }
    if (publish && !isJudgeTestsLoaded) {
      setError("Load the judge tests before publishing this problem.");
      return;
    }
    const nextDraft = { ...draft, published: publish };
    const errors = publish ? validateQuestion(nextDraft, judgeTests) : [];
    if (errors.length) {
      setValidationErrors(errors);
      return;
    }
    if (!nextDraft.title.trim() || !nextDraft.slug.trim() || !nextDraft.description.trim()) {
      setError("A title, slug, and problem statement are required.");
      return;
    }
    if (nextDraft.allowedLanguages.length === 0) {
      setError("Choose at least one language.");
      return;
    }
    setSaving(true);
    try {
      await onSave(toQuestionInput(weekId, nextDraft));
      setDraft(nextDraft);
      setMessage(
        publish
          ? "Problem published."
          : question
            ? "Problem changes saved."
            : "Problem saved as a draft.",
      );
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Problem could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  function toggleLanguage(language: ProgrammingLanguage) {
    const selected = draft.allowedLanguages.includes(language);
    if (!selected && !draft.starterCode[language]?.trim()) {
      update("starterCode", { ...draft.starterCode, [language]: starterCode(language) });
    }
    update(
      "allowedLanguages",
      selected
        ? draft.allowedLanguages.filter((item) => item !== language)
        : [...draft.allowedLanguages, language],
    );
  }

  function applyJavaStarterTemplate(template: JavaStarterTemplate) {
    const currentCode = draft.starterCode.java ?? "";
    const builtInTemplates = [javaStarterCode("scanner"), javaStarterCode("fastIo")];
    if (
      currentCode.trim() &&
      !builtInTemplates.includes(currentCode) &&
      !window.confirm("Replace the current Java starter code with this template?")
    ) {
      return;
    }
    update("starterCode", { ...draft.starterCode, java: javaStarterCode(template) });
  }

  function updateExample(index: number, changes: Partial<QuestionExample>) {
    update(
      "examples",
      draft.examples.map((example, itemIndex) =>
        itemIndex === index ? { ...example, ...changes } : example,
      ),
    );
  }

  function moveExample(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.examples.length) return;
    const next = [...draft.examples];
    [next[index], next[target]] = [next[target], next[index]];
    update("examples", next);
  }

  return (
    <form
      className="admin-entity-form question-editor-form"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div className="admin-editor-heading">
        <div>
          <h3>{question ? "Edit problem" : "Create problem"}</h3>
          <p>{week ? `${week.company} · ${week.title}` : "Select a company sheet"}</p>
        </div>
        {question && (
          <Badge tone={question.published ? "strong" : "quiet"}>
            {question.published ? "Published" : "Draft"}
          </Badge>
        )}
      </div>
      <div className="admin-field-grid">
        <label>
          <span>Problem title</span>
          <input
            value={draft.title}
            maxLength={160}
            onChange={(event) => {
              update("title", event.target.value);
              if (!question || !draft.slug) update("slug", slugify(event.target.value));
            }}
            required
          />
        </label>
        <label>
          <span>Slug</span>
          <input
            value={draft.slug}
            maxLength={160}
            onChange={(event) => update("slug", slugify(event.target.value))}
            required
          />
        </label>
        <label>
          <span>Difficulty</span>
          <select
            value={draft.difficulty}
            onChange={(event) => update("difficulty", event.target.value as Difficulty)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
        <label>
          <span>Topics (comma separated)</span>
          <input
            value={draft.topics}
            onChange={(event) => update("topics", event.target.value)}
            placeholder="Arrays, Graphs"
          />
        </label>
        <label className="admin-field-span">
          <span>Problem statement</span>
          <MarkdownEditor
            id="problem-markdown"
            value={draft.description}
            onChange={(value) => update("description", value)}
            rows={10}
          />
        </label>
        <label>
          <span>Input format</span>
          <textarea
            rows={3}
            value={draft.inputFormat}
            onChange={(event) => update("inputFormat", event.target.value)}
          />
        </label>
        <label>
          <span>Output format</span>
          <textarea
            rows={3}
            value={draft.outputFormat}
            onChange={(event) => update("outputFormat", event.target.value)}
          />
        </label>
        <label className="admin-field-span">
          <span>Constraints (one per line)</span>
          <textarea
            rows={3}
            value={draft.constraints}
            onChange={(event) => update("constraints", event.target.value)}
            placeholder="1 ≤ n ≤ 10⁵"
          />
        </label>
        <fieldset className="admin-language-fieldset admin-field-span">
          <legend>Allowed languages</legend>
          <div className="admin-language-grid">
            {languageOptions.map((language) => (
              <label className="admin-check-option" key={language.value}>
                <input
                  type="checkbox"
                  checked={draft.allowedLanguages.includes(language.value)}
                  onChange={() => toggleLanguage(language.value)}
                />
                <span>{language.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <section
          className="admin-field-span admin-starter-code-section"
          aria-labelledby="starter-code-title"
        >
          <div className="admin-starter-code-heading">
            <div>
              <h4 id="starter-code-title">Starter code</h4>
              <p>
                Choose a language to edit the code students receive when they open this problem.
              </p>
            </div>
          </div>
          <div className="admin-starter-code-list">
            {draft.allowedLanguages.map((language) => {
              const languageLabel =
                languageOptions.find((option) => option.value === language)?.label ?? language;
              const hasStarterCode = Boolean(draft.starterCode[language]?.trim());
              return (
                <div className="admin-starter-code-row" key={language}>
                  <div>
                    <strong>{languageLabel}</strong>
                    <span>
                      {hasStarterCode ? "Starter code configured" : "No starter code configured"}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    aria-label={`Edit ${languageLabel} starter code`}
                    onClick={() => setStarterCodeLanguage(language)}
                  >
                    Edit code
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
        <label>
          <span>Points</span>
          <input
            type="number"
            min="0"
            max="100000"
            value={draft.points}
            onChange={(event) => update("points", event.target.value)}
          />
        </label>
        <label>
          <span>Time limit (ms)</span>
          <input
            type="number"
            min="50"
            max="30000"
            value={draft.timeLimitMs}
            onChange={(event) => update("timeLimitMs", event.target.value)}
          />
        </label>
        <label>
          <span>Output limit (bytes)</span>
          <input
            type="number"
            min="1"
            max="1048576"
            value={draft.outputLimitBytes}
            onChange={(event) => update("outputLimitBytes", event.target.value)}
          />
        </label>
        <label>
          <span>Problem order</span>
          <input
            type="number"
            min="1"
            step="1"
            value={draft.order}
            onChange={(event) => update("order", event.target.value)}
          />
        </label>
      </div>

      <section className="admin-case-section" aria-labelledby="sample-tests-title">
        <div className="admin-case-heading">
          <div>
            <h4 id="sample-tests-title">Sample tests</h4>
            <p>These cases appear in the student workspace and can be run manually.</p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="Add sample"
            title="Add sample"
            disabled={draft.examples.length >= 20}
            onClick={() =>
              update("examples", [
                ...draft.examples,
                { input: "", expectedOutput: "", explanation: "", timeLimitMs: null },
              ])
            }
          >
            <Plus size={13} aria-hidden="true" />
          </Button>
        </div>
        {!draft.examples.length && <p className="admin-empty-copy">No sample tests yet.</p>}
        {draft.examples.map((example, index) => (
          <div className="admin-case-card" key={`sample-${index}`}>
            <div className="admin-case-card-heading">
              <strong>Sample {index + 1}</strong>
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  title="Move sample up"
                  aria-label="Move sample up"
                  disabled={index === 0}
                  onClick={() => moveExample(index, -1)}
                >
                  <ArrowUp size={13} />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  title="Move sample down"
                  aria-label="Move sample down"
                  disabled={index === draft.examples.length - 1}
                  onClick={() => moveExample(index, 1)}
                >
                  <ArrowDown size={13} />
                </Button>
                <InlineConfirm
                  label={<Trash2 size={13} />}
                  prompt={`Delete sample ${index + 1}?`}
                  onConfirm={() =>
                    update(
                      "examples",
                      draft.examples.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                />
              </div>
            </div>
            <div className="admin-case-fields">
              <label>
                <span>stdin</span>
                <textarea
                  rows={3}
                  value={example.input}
                  onChange={(event) => updateExample(index, { input: event.target.value })}
                  spellCheck={false}
                />
              </label>
              <label>
                <span>Expected stdout</span>
                <textarea
                  rows={3}
                  value={example.expectedOutput}
                  onChange={(event) => updateExample(index, { expectedOutput: event.target.value })}
                  spellCheck={false}
                />
              </label>
              <label className="admin-case-explanation">
                <span>Explanation (optional)</span>
                <textarea
                  rows={2}
                  value={example.explanation ?? ""}
                  onChange={(event) => updateExample(index, { explanation: event.target.value })}
                />
              </label>
              <label>
                <span>Time limit override (ms, optional)</span>
                <input
                  type="number"
                  min="100"
                  max="10000"
                  value={example.timeLimitMs ?? ""}
                  onChange={(event) =>
                    updateExample(index, {
                      timeLimitMs: event.target.value ? Number(event.target.value) : null,
                    })
                  }
                />
              </label>
            </div>
          </div>
        ))}
      </section>

      {validationErrors.length > 0 && (
        <ul className="admin-validation-list" role="alert">
          {validationErrors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="admin-form-success" role="status">
          {message}
        </p>
      )}
      <div className="admin-editor-footer question-editor-footer">
        <span>
          {question?.id ? `ID · ${question.id}` : "Save a draft before adding judge tests."}
        </span>
        <div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={saving || busy}
            onClick={() => void save(false)}
          >
            <Save size={13} /> Save draft
          </Button>
          <Button type="submit" size="sm" variant="secondary" disabled={saving || busy}>
            <Save size={13} /> {saving || busy ? "Saving…" : "Save changes"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="primary"
            disabled={saving || busy || !question}
            onClick={() => void save(true)}
          >
            {question?.published ? "Update publication" : "Publish problem"}
          </Button>
        </div>
      </div>
      {starterCodeLanguage && (
        <dialog
          ref={starterCodeDialogRef}
          className={`starter-code-dialog${starterCodeLanguage === "java" ? " has-java-templates" : ""}`}
          aria-labelledby="starter-code-dialog-title"
          aria-describedby="starter-code-dialog-description"
          onCancel={(event) => {
            event.preventDefault();
            closeStarterCodeDialog();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeStarterCodeDialog();
          }}
        >
          <div className="starter-code-dialog-heading">
            <div>
              <h2 id="starter-code-dialog-title">
                {languageOptions.find((option) => option.value === starterCodeLanguage)?.label ??
                  starterCodeLanguage}{" "}
                starter code
              </h2>
              <p id="starter-code-dialog-description">
                This code is loaded into the editor when a student selects this language.
              </p>
            </div>
            <Button type="button" size="sm" variant="ghost" onClick={closeStarterCodeDialog}>
              Close
            </Button>
          </div>
          {starterCodeLanguage === "java" && (
            <div
              className="starter-code-template-controls"
              role="group"
              aria-label="Java templates"
            >
              <span>Start from a template</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => applyJavaStarterTemplate("scanner")}
              >
                Scanner + System.out.println
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => applyJavaStarterTemplate("fastIo")}
              >
                Fast I/O
              </Button>
            </div>
          )}
          <label className="starter-code-dialog-label" htmlFor="starter-code-editor">
            Code template
          </label>
          <textarea
            id="starter-code-editor"
            className="admin-code-field starter-code-dialog-editor"
            value={draft.starterCode[starterCodeLanguage] ?? ""}
            onChange={(event) =>
              update("starterCode", {
                ...draft.starterCode,
                [starterCodeLanguage]: event.target.value,
              })
            }
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoFocus
            placeholder={`Starter code for ${starterCodeLanguage}`}
          />
          <div className="starter-code-dialog-footer">
            <span>Changes are included when you save the problem.</span>
            <Button type="button" size="sm" variant="primary" onClick={closeStarterCodeDialog}>
              Done
            </Button>
          </div>
        </dialog>
      )}
    </form>
  );
}

function JudgeTestsManager({ weekId, question }: { weekId: string; question: Question }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const testsKey = ["admin-judge-tests", weekId, question.id];
  const testsQuery = useQuery({
    queryKey: testsKey,
    queryFn: () => listJudgeTests(weekId, question.id),
    staleTime: 10_000,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: testsKey });
  const saveMutation = useMutation({
    mutationFn: async ({ id, input }: { id: string | null; input: AdminTestInput }) => {
      const currentTests = testsQuery.data;
      if (!currentTests) throw new Error("Load the judge tests before editing them.");
      const nextTests = id
        ? currentTests.map((test) => (test.id === id ? { ...test, ...input } : test))
        : [...currentTests, input];
      const caseLimitErrors = validateLocalJudgeCases([...question.examples, ...nextTests]);
      if (question.published && caseLimitErrors.length) {
        throw new Error(
          `This change would exceed the local judge limits: ${caseLimitErrors[0]} Remove other test data before saving.`,
        );
      }
      if (id) return updateJudgeTest(weekId, question.id, id, input, user!.uid);
      return createJudgeTest(weekId, question.id, input, user!.uid);
    },
    onSuccess: async () => {
      setEditingId(null);
      await invalidate();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteJudgeTest(weekId, question.id, id, user!.uid),
    onSuccess: invalidate,
  });
  const reorderMutation = useMutation({
    mutationFn: (tests: TestCase[]) => reorderJudgeTests(weekId, question.id, tests, user!.uid),
    onSuccess: invalidate,
  });
  const tests = testsQuery.data ?? [];

  function moveTest(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= tests.length) return;
    const next = [...tests];
    [next[index], next[target]] = [next[target], next[index]];
    reorderMutation.mutate(next);
  }

  return (
    <section className="admin-case-section admin-judge-section" aria-labelledby="judge-tests-title">
      <div className="admin-case-heading">
        <div>
          <h4 id="judge-tests-title">Judge tests</h4>
          <p>
            Private test inputs for the local judge. These definitions are not rendered in the
            student workspace, but client-side data is technically extractable.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={!testsQuery.isSuccess}
          onClick={() => setEditingId("new")}
        >
          <FilePlus2 size={13} /> Add judge test
        </Button>
      </div>
      {testsQuery.isPending && (
        <p className="admin-empty-copy" role="status">
          Loading judge tests…
        </p>
      )}
      {testsQuery.isError && (
        <ErrorState error={testsQuery.error} retry={() => void testsQuery.refetch()} />
      )}
      {tests.map((test, index) => (
        <article className="admin-test-row" key={test.id}>
          <div>
            <strong>Judge test {index + 1}</strong>
            <span>
              {test.input.length.toLocaleString()} input chars ·{" "}
              {test.expectedOutput.length.toLocaleString()} expected chars
            </span>
          </div>
          <div className="admin-test-actions">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              title="Move test up"
              aria-label="Move test up"
              disabled={index === 0 || reorderMutation.isPending}
              onClick={() => moveTest(index, -1)}
            >
              <ArrowUp size={13} />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              title="Move test down"
              aria-label="Move test down"
              disabled={index === tests.length - 1 || reorderMutation.isPending}
              onClick={() => moveTest(index, 1)}
            >
              <ArrowDown size={13} />
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditingId(test.id)}>
              Edit
            </Button>
            <InlineConfirm
              label={<Trash2 size={13} />}
              prompt={`Delete judge test ${index + 1}?`}
              onConfirm={() => deleteMutation.mutate(test.id)}
            />
          </div>
          {editingId === test.id && (
            <JudgeTestForm
              key={test.id}
              test={test}
              busy={saveMutation.isPending}
              onCancel={() => setEditingId(null)}
              onSave={(input) => saveMutation.mutateAsync({ id: test.id, input })}
            />
          )}
        </article>
      ))}
      {editingId === "new" && (
        <JudgeTestForm
          key="new-test"
          test={null}
          busy={saveMutation.isPending}
          onCancel={() => setEditingId(null)}
          onSave={(input) =>
            saveMutation.mutateAsync({ id: null, input: { ...input, order: tests.length } })
          }
        />
      )}
      {testsQuery.isSuccess && !tests.length && (
        <p className="admin-empty-copy">No judge tests yet. Add at least one before publishing.</p>
      )}
      {saveMutation.isError && (
        <p className="admin-form-error" role="alert">
          {saveMutation.error.message}
        </p>
      )}
      {deleteMutation.isError && (
        <p className="admin-form-error" role="alert">
          {deleteMutation.error.message}
        </p>
      )}
      {reorderMutation.isError && (
        <p className="admin-form-error" role="alert">
          {reorderMutation.error.message}
        </p>
      )}
    </section>
  );
}

function JudgeTestForm({
  test,
  busy,
  onCancel,
  onSave,
}: {
  test: TestCase | null;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: AdminTestInput) => Promise<unknown>;
}) {
  const [input, setInput] = useState(test?.input ?? "");
  const [expectedOutput, setExpectedOutput] = useState(test?.expectedOutput ?? "");
  const [timeLimitMs, setTimeLimitMs] = useState(
    test?.timeLimitMs == null ? "" : String(test.timeLimitMs),
  );
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim() && !expectedOutput.trim()) {
      setError("Add input or expected output before saving this test.");
      return;
    }
    if (
      timeLimitMs &&
      (!Number.isInteger(Number(timeLimitMs)) ||
        Number(timeLimitMs) < 100 ||
        Number(timeLimitMs) > 10000)
    ) {
      setError("Override must be between 100 and 10,000 ms.");
      return;
    }
    setError(null);
    try {
      await onSave({
        input,
        expectedOutput,
        order: test?.order ?? 0,
        timeLimitMs: timeLimitMs ? Number(timeLimitMs) : null,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Judge test could not be saved.");
    }
  }
  return (
    <form className="admin-test-form" onSubmit={(event) => void submit(event)}>
      <label>
        <span>stdin</span>
        <textarea
          rows={4}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
        />
      </label>
      <label>
        <span>Expected stdout</span>
        <textarea
          rows={4}
          value={expectedOutput}
          onChange={(event) => setExpectedOutput(event.target.value)}
          spellCheck={false}
        />
      </label>
      <label>
        <span>Time limit override (ms, optional)</span>
        <input
          type="number"
          min="100"
          max="10000"
          value={timeLimitMs}
          onChange={(event) => setTimeLimitMs(event.target.value)}
        />
      </label>
      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-test-form-actions">
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" variant="primary" disabled={busy}>
          {busy ? "Saving…" : test ? "Save test" : "Create test"}
        </Button>
      </div>
    </form>
  );
}
