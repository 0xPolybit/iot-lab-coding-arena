import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, CircleAlert, FilePlus2, ShieldCheck, UserRoundCog } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ErrorState } from "../../components/EmptyState";
import { PageHeading } from "../../components/PageHeading";
import {
  assignUserRole,
  createQuestion,
  createWeek,
  listAdminUsers,
  listAdminWeeks,
} from "../../firebase/admin";
import type { Difficulty, UserRole } from "../../types/models";

type AdminTab = "weeks" | "questions" | "access";

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("weeks");
  const tabs: { id: AdminTab; label: string; icon: typeof CalendarPlus }[] = [
    { id: "weeks", label: "Publish a week", icon: CalendarPlus },
    { id: "questions", label: "Add a question", icon: FilePlus2 },
    { id: "access", label: "Manage roles", icon: UserRoundCog },
  ];

  return (
    <div className="page-content admin-page">
      <PageHeading
        title="Administration"
        description="Publish challenge content and manage lab access."
        actions={
          <Badge tone="warning">
            <ShieldCheck size={13} /> Admin
          </Badge>
        }
      />
      <div className="admin-tabs" role="tablist" aria-label="Admin tools">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`admin-tab${tab === id ? " active" : ""}`}
            key={id}
            onClick={() => setTab(id)}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>
      {tab === "weeks" && <WeekForm />}
      {tab === "questions" && <QuestionForm />}
      {tab === "access" && <RolesPanel />}
    </div>
  );
}

function WeekForm() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const createMutation = useMutation({
    mutationFn: (input: Parameters<typeof createWeek>[0]) => createWeek(input, user!.uid),
    onSuccess: async () => {
      setMessage("Week created.");
      await queryClient.invalidateQueries({ queryKey: ["weeks"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-weeks"] });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const start = new Date(String(form.get("startsAt")));
    const end = new Date(String(form.get("endsAt")));
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setMessage("Choose an end time after the start time.");
      return;
    }
    createMutation.mutate({
      number: Number(form.get("number")),
      title: String(form.get("title")).trim(),
      company: String(form.get("company")).trim(),
      companyLogoUrl: String(form.get("companyLogoUrl") || "").trim() || null,
      description: String(form.get("description")).trim(),
      startsAt: start,
      endsAt: end,
      status: form.get("published") === "on" ? "published" : "draft",
      penaltyMinutes: Number(form.get("penaltyMinutes")),
    });
    event.currentTarget.reset();
  }

  return (
    <section className="admin-form-section" aria-labelledby="week-form-title">
      <div className="admin-form-heading">
        <div>
          <h2 id="week-form-title">Create a challenge week</h2>
          <p>Set the week details before attaching questions.</p>
        </div>
      </div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <label>
            <span>Week number</span>
            <input name="number" type="number" min="1" step="1" required placeholder="1" />
          </label>
          <label>
            <span>Title</span>
            <input name="title" required maxLength={90} placeholder="A concise challenge title" />
          </label>
          <label>
            <span>Company or challenge partner</span>
            <input name="company" required maxLength={120} defaultValue="IoT Lab" />
          </label>
          <label>
            <span>Company logo URL</span>
            <input name="companyLogoUrl" type="url" placeholder="https://…" />
          </label>
          <label className="span-two">
            <span>Description</span>
            <textarea
              name="description"
              rows={3}
              maxLength={500}
              placeholder="What students will work on this week"
            />
          </label>
          <label>
            <span>Starts</span>
            <input name="startsAt" type="datetime-local" required />
          </label>
          <label>
            <span>Ends</span>
            <input name="endsAt" type="datetime-local" required />
          </label>
          <label>
            <span>Penalty per wrong submission (minutes)</span>
            <input
              name="penaltyMinutes"
              type="number"
              min="0"
              max="10000"
              defaultValue="0"
              required
            />
          </label>
        </div>
        <div className="admin-form-footer">
          <label className="checkbox-line">
            <input name="published" type="checkbox" /> <span>Publish this week when created</span>
          </label>
          <Button variant="primary" type="submit" disabled={createMutation.isPending}>
            <CalendarPlus size={14} /> {createMutation.isPending ? "Creating…" : "Create week"}
          </Button>
        </div>
        {message && (
          <p
            className={createMutation.isError ? "admin-form-error" : "admin-form-success"}
            role="status"
          >
            {message}
          </p>
        )}
        {createMutation.isError && (
          <p className="admin-form-error" role="alert">
            {createMutation.error.message}
          </p>
        )}
      </form>
    </section>
  );
}

function QuestionForm() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const weeksQuery = useQuery({ queryKey: ["admin-weeks"], queryFn: listAdminWeeks });
  const [message, setMessage] = useState<string | null>(null);
  const createMutation = useMutation({
    mutationFn: (input: Parameters<typeof createQuestion>[0]) => createQuestion(input, user!.uid),
    onSuccess: async () => {
      setMessage("Question created.");
      await queryClient.invalidateQueries({ queryKey: ["questions"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-weeks"] });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    let cases: { input: string; expectedOutput: string }[];
    try {
      const parsed: unknown = JSON.parse(String(form.get("samples") || "[]"));
      if (
        !Array.isArray(parsed) ||
        parsed.some(
          (item) => typeof item?.input !== "string" || typeof item?.expectedOutput !== "string",
        )
      ) {
        throw new Error(
          "Sample cases must be an array of objects with input and expectedOutput strings.",
        );
      }
      cases = parsed;
      if (cases.length > 20) throw new Error("Add up to 20 sample cases.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sample cases must be valid JSON.");
      return;
    }

    createMutation.mutate({
      weekId: String(form.get("weekId")),
      title: String(form.get("title")).trim(),
      difficulty: String(form.get("difficulty")) as Difficulty,
      topics: String(form.get("topics"))
        .split(",")
        .map((topic) => topic.trim())
        .filter(Boolean),
      description: String(form.get("statement")).trim(),
      inputFormat: String(form.get("inputFormat")).trim(),
      outputFormat: String(form.get("outputFormat")).trim(),
      constraints: String(form.get("constraints"))
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      examples: cases,
      starterCode: {},
      allowedLanguages: ["rust", "cpp", "python", "java", "javascript"],
      timeLimitMs: Number(form.get("timeLimitMs")),
      outputLimitBytes: Number(form.get("outputLimitBytes")),
      points: Number(form.get("points")),
      order: Number(form.get("order")),
      published: form.get("published") === "on",
    });
    event.currentTarget.reset();
  }

  if (weeksQuery.isPending)
    return (
      <div className="loading-row">
        <span className="context-signal" /> Loading challenge weeks…
      </div>
    );
  if (weeksQuery.isError)
    return <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />;
  if (weeksQuery.data.length === 0)
    return (
      <div className="admin-callout">
        <CircleAlert size={16} /> Create a week before attaching questions to it.
      </div>
    );

  return (
    <section className="admin-form-section" aria-labelledby="question-form-title">
      <div className="admin-form-heading">
        <div>
          <h2 id="question-form-title">Add a question</h2>
          <p>Published statement and sample cases become visible to students.</p>
        </div>
      </div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <label>
            <span>Challenge week</span>
            <select name="weekId" required defaultValue="">
              <option value="" disabled>
                Choose a week
              </option>
              {weeksQuery.data.map((week) => (
                <option key={week.id} value={week.id}>
                  W{String(week.number).padStart(2, "0")} · {week.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Question title</span>
            <input name="title" required maxLength={110} placeholder="Problem title" />
          </label>
          <label>
            <span>Difficulty</span>
            <select name="difficulty" defaultValue="medium">
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <label>
            <span>Topics, comma separated</span>
            <input name="topics" placeholder="Arrays, Greedy" />
          </label>
          <label className="span-two">
            <span>Problem statement</span>
            <textarea
              name="statement"
              rows={5}
              required
              placeholder="Describe the task and expected behavior"
            />
          </label>
          <label>
            <span>Input format</span>
            <textarea name="inputFormat" rows={3} />
          </label>
          <label>
            <span>Output format</span>
            <textarea name="outputFormat" rows={3} />
          </label>
          <label className="span-two">
            <span>Constraints, one per line</span>
            <textarea name="constraints" rows={3} placeholder="1 ≤ n ≤ 10⁵" />
          </label>
          <label className="span-two">
            <span>Sample cases (JSON)</span>
            <textarea
              name="samples"
              rows={5}
              defaultValue="[]"
              placeholder={'[{ "input": "...", "expectedOutput": "..." }]'}
              spellCheck={false}
            />
          </label>
          <label>
            <span>Time limit (ms)</span>
            <input
              name="timeLimitMs"
              type="number"
              min="100"
              max="10000"
              defaultValue="2000"
              required
            />
          </label>
          <label>
            <span>Output limit (bytes)</span>
            <input
              name="outputLimitBytes"
              type="number"
              min="1"
              max="1048576"
              defaultValue="65536"
              required
            />
          </label>
          <label>
            <span>Points</span>
            <input name="points" type="number" min="0" defaultValue="100" required />
          </label>
          <label>
            <span>Question order</span>
            <input name="order" type="number" min="1" defaultValue="1" required />
          </label>
        </div>
        <div className="admin-form-footer">
          <label className="checkbox-line">
            <input name="published" type="checkbox" /> <span>Publish this question</span>
          </label>
          <Button variant="primary" type="submit" disabled={createMutation.isPending || !user}>
            <FilePlus2 size={14} /> {createMutation.isPending ? "Creating…" : "Add question"}
          </Button>
        </div>
        {message && (
          <p
            className={createMutation.isError ? "admin-form-error" : "admin-form-success"}
            role="status"
          >
            {message}
          </p>
        )}
        {createMutation.isError && (
          <p className="admin-form-error" role="alert">
            {createMutation.error.message}
          </p>
        )}
      </form>
    </section>
  );
}

function RolesPanel() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: listAdminUsers });
  const roleMutation = useMutation({
    mutationFn: ({ uid, role }: { uid: string; role: UserRole }) => assignUserRole(uid, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });
  const matches = (usersQuery.data ?? []).filter((candidate) =>
    `${candidate.displayName} ${candidate.email}`.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <section className="admin-form-section" aria-labelledby="roles-title">
      <div className="admin-form-heading">
        <div>
          <h2 id="roles-title">Student role assignments</h2>
          <p>
            Only administrators can change these Firestore records. No role is selected at login.
          </p>
        </div>
      </div>
      {usersQuery.isError && (
        <ErrorState error={usersQuery.error} retry={() => void usersQuery.refetch()} />
      )}
      <div className="roles-filter">
        <label htmlFor="role-filter">Find a student</label>
        <input
          id="role-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Name or @kiit.ac.in email"
        />
      </div>
      {usersQuery.isPending ? (
        <div className="loading-row">
          <span className="context-signal" /> Loading student profiles…
        </div>
      ) : matches.length === 0 ? (
        <p className="roles-empty">No matching student profiles.</p>
      ) : (
        <div className="roles-table">
          <div className="roles-row roles-table-header">
            <span>Student</span>
            <span>Role</span>
            <span>Assignment</span>
          </div>
          {matches.map((student) => (
            <div className="roles-row" key={student.uid}>
              <div className="role-student">
                <strong>{student.displayName}</strong>
                <span>{student.email}</span>
              </div>
              <Badge
                tone={
                  student.role === "admin"
                    ? "warning"
                    : student.role === "member"
                      ? "signal"
                      : "quiet"
                }
              >
                {student.role}
              </Badge>
              <select
                aria-label={`Role for ${student.displayName}`}
                value={student.role}
                disabled={roleMutation.isPending}
                onChange={(event) =>
                  roleMutation.mutate({ uid: student.uid, role: event.target.value as UserRole })
                }
              >
                <option value="guest">Guest</option>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      )}
      {roleMutation.isError && (
        <p className="admin-form-error" role="alert">
          {roleMutation.error.message}
        </p>
      )}
      {roleMutation.isSuccess && (
        <p className="admin-form-success" role="status">
          Role assignment saved.
        </p>
      )}
    </section>
  );
}
