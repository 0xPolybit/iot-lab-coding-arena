import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, CalendarPlus, Copy, Pencil, Plus, RotateCcw } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  createWeek,
  deleteDraftWeekSafely,
  duplicateWeek,
  listAdminWeeks,
  updateWeek,
  type NewWeekInput,
} from "../../firebase/admin";
import type { FirestoreDate, Week, WeekStatus } from "../../types/models";

const weekStatuses: { value: Exclude<WeekStatus, "published">; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

function millis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

function dateInput(value: FirestoreDate): string {
  const date = value instanceof Date ? value : value.toDate();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function currentScheduledStatus(startsAt: Date, endsAt: Date): WeekStatus {
  const now = Date.now();
  if (startsAt.getTime() > now) return "scheduled";
  if (endsAt.getTime() <= now) return "completed";
  return "active";
}

function canonicalStatus(week: Week): Exclude<WeekStatus, "published"> {
  if (week.status !== "published") return week.status;
  return currentScheduledStatus(
    new Date(millis(week.startsAt)),
    new Date(millis(week.endsAt)),
  ) as Exclude<WeekStatus, "published">;
}

function statusTone(status: WeekStatus): "warning" | "signal" | "quiet" | "default" {
  if (status === "active" || status === "published") return "signal";
  if (status === "scheduled") return "warning";
  if (status === "archived") return "default";
  return "quiet";
}

function statusName(status: WeekStatus): string {
  return status === "published" ? "Published" : status[0].toUpperCase() + status.slice(1);
}

function ConfirmAction({
  label,
  confirmLabel,
  disabled,
  onConfirm,
}: {
  label: ReactNode;
  confirmLabel: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button
        size="sm"
        variant="ghost"
        disabled={disabled}
        title={confirmLabel}
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
    );
  }
  return (
    <span className="admin-confirm-inline" role="alertdialog" aria-label={confirmLabel}>
      <span>{confirmLabel}</span>
      <Button
        size="sm"
        variant="danger"
        disabled={disabled}
        onClick={() => {
          onConfirm();
          setConfirming(false);
        }}
      >
        Confirm
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </span>
  );
}

export function WeeksManagement() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const weeksQuery = useQuery({
    queryKey: ["admin-weeks"],
    queryFn: listAdminWeeks,
    staleTime: 30_000,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const selectedWeek = weeksQuery.data?.find((week) => week.id === selectedId) ?? null;
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-weeks"] }),
      queryClient.invalidateQueries({ queryKey: ["weeks"] }),
      queryClient.invalidateQueries({ queryKey: ["competition-weeks-catalog"] }),
    ]);
  };
  const createMutation = useMutation({
    mutationFn: (input: NewWeekInput) => createWeek(input, user!.uid),
    onSuccess: async (id) => {
      setSelectedId(id);
      await refresh();
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ weekId, input }: { weekId: string; input: Partial<NewWeekInput> }) =>
      updateWeek(weekId, input, user!.uid),
    onSuccess: refresh,
  });
  const duplicateMutation = useMutation({
    mutationFn: (weekId: string) => duplicateWeek(weekId, user!.uid),
    onSuccess: async (id) => {
      setSelectedId(id);
      await refresh();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (weekId: string) => deleteDraftWeekSafely(weekId, user!.uid),
    onSuccess: async (_, weekId) => {
      setSelectedId((current) => (current === weekId ? null : current));
      await refresh();
    },
  });

  function changeVisibility(week: Week) {
    setActionError(null);
    const status =
      week.status === "draft"
        ? currentScheduledStatus(new Date(millis(week.startsAt)), new Date(millis(week.endsAt)))
        : "draft";
    updateMutation.mutate({ weekId: week.id, input: { status } });
  }

  async function saveWeek(input: NewWeekInput) {
    if (!user) throw new Error("Your administrator session has expired. Sign in again.");
    if (selectedWeek) {
      await updateWeek(selectedWeek.id, input, user.uid);
      await refresh();
      return selectedWeek.id;
    }
    return createMutation.mutateAsync(input);
  }

  return (
    <section className="admin-management" aria-labelledby="weeks-title">
      <header className="admin-management-heading">
        <div>
          <h2 id="weeks-title">Competition weeks</h2>
          <p>Set the schedule and publication state before students open a challenge.</p>
        </div>
        <Button
          size="sm"
          variant="primary"
          onClick={() => setSelectedId(null)}
          aria-label="Create week"
        >
          <Plus size={14} /> New week
        </Button>
      </header>
      {weeksQuery.isError && (
        <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />
      )}
      <div className="admin-split-view">
        <div className="admin-record-list" aria-label="Existing weeks">
          {weeksQuery.isPending ? (
            <p className="admin-list-hint" role="status">
              Loading weeks…
            </p>
          ) : weeksQuery.data?.length ? (
            [...weeksQuery.data]
              .sort((a, b) => b.number - a.number)
              .map((week) => (
                <article
                  className={`admin-record${selectedId === week.id ? " selected" : ""}`}
                  key={week.id}
                >
                  <button
                    type="button"
                    className="admin-record-main"
                    onClick={() => setSelectedId(week.id)}
                    aria-current={selectedId === week.id ? "true" : undefined}
                  >
                    <span className="admin-record-title">
                      W{String(week.number).padStart(2, "0")} · {week.title}
                    </span>
                    <span className="admin-record-subtitle">{week.company}</span>
                    <Badge tone={statusTone(week.status)}>{statusName(week.status)}</Badge>
                  </button>
                  <div className="admin-record-actions">
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Edit week"
                      aria-label={`Edit ${week.title}`}
                      onClick={() => setSelectedId(week.id)}
                    >
                      <Pencil size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Duplicate week"
                      aria-label={`Duplicate ${week.title}`}
                      disabled={duplicateMutation.isPending}
                      onClick={() => duplicateMutation.mutate(week.id)}
                    >
                      <Copy size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      title={week.status === "draft" ? "Publish week" : "Unpublish week"}
                      aria-label={
                        week.status === "draft"
                          ? `Publish ${week.title}`
                          : `Unpublish ${week.title}`
                      }
                      disabled={updateMutation.isPending || week.status === "archived"}
                      onClick={() => changeVisibility(week)}
                    >
                      {week.status === "draft" ? (
                        <CalendarPlus size={13} />
                      ) : (
                        <RotateCcw size={13} />
                      )}
                    </Button>
                    <ConfirmAction
                      label={<Archive size={13} />}
                      confirmLabel={`Archive ${week.title}?`}
                      disabled={updateMutation.isPending}
                      onConfirm={() =>
                        updateMutation.mutate({ weekId: week.id, input: { status: "archived" } })
                      }
                    />
                    {week.status === "draft" && (
                      <ConfirmAction
                        label="Delete"
                        confirmLabel={`Delete draft ${week.title}?`}
                        disabled={deleteMutation.isPending}
                        onConfirm={() => {
                          setActionError(null);
                          deleteMutation.mutate(week.id, {
                            onError: (error) => setActionError(error.message),
                          });
                        }}
                      />
                    )}
                  </div>
                </article>
              ))
          ) : (
            <p className="admin-list-hint">
              No weeks yet. Create the first week to start adding questions.
            </p>
          )}
        </div>
        <div className="admin-editor-panel">
          <WeekEditor
            key={selectedWeek?.id ?? "new-week"}
            week={selectedWeek}
            busy={createMutation.isPending || updateMutation.isPending}
            onSave={saveWeek}
          />
          {createMutation.isError && (
            <p className="admin-form-error" role="alert">
              {createMutation.error.message}
            </p>
          )}
          {updateMutation.isError && (
            <p className="admin-form-error" role="alert">
              {updateMutation.error.message}
            </p>
          )}
          {actionError && (
            <p className="admin-form-error" role="alert">
              {actionError}
            </p>
          )}
          {duplicateMutation.isError && (
            <p className="admin-form-error" role="alert">
              {duplicateMutation.error.message}
            </p>
          )}
          {deleteMutation.isError && (
            <p className="admin-form-error" role="alert">
              {deleteMutation.error.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function WeekEditor({
  week,
  busy,
  onSave,
}: {
  week: Week | null;
  busy: boolean;
  onSave: (input: NewWeekInput) => Promise<string | void>;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState(() => ({
    number: String(week?.number ?? 1),
    title: week?.title ?? "",
    company: week?.company ?? "IoT Lab",
    companyLogoUrl: week?.companyLogoUrl ?? "",
    description: week?.description ?? "",
    startsAt: week ? dateInput(week.startsAt) : dateInput(new Date()),
    endsAt: week
      ? dateInput(week.endsAt)
      : dateInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    penaltyMinutes: String(week?.penaltyMinutes ?? 0),
    status: week ? canonicalStatus(week) : "draft",
  }));

  function set<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const startsAt = new Date(values.startsAt);
    const endsAt = new Date(values.endsAt);
    if (!values.title.trim() || !values.company.trim()) {
      setError("Enter a title and company before saving.");
      return;
    }
    if (!Number.isInteger(Number(values.number)) || Number(values.number) < 1) {
      setError("Week number must be a positive whole number.");
      return;
    }
    if (
      !Number.isFinite(startsAt.getTime()) ||
      !Number.isFinite(endsAt.getTime()) ||
      endsAt <= startsAt
    ) {
      setError("Choose an end date and time after the start.");
      return;
    }
    const logo = values.companyLogoUrl.trim();
    if (logo && !logo.startsWith("https://")) {
      setError("Company logo URLs must begin with https://.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        number: Number(values.number),
        title: values.title.trim(),
        company: values.company.trim(),
        companyLogoUrl: logo || null,
        description: values.description.trim(),
        startsAt,
        endsAt,
        status: values.status,
        penaltyMinutes: Number(values.penaltyMinutes),
      });
      setMessage(week ? "Week updated." : "Week created as a draft.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The week could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-entity-form" onSubmit={(event) => void submit(event)}>
      <div className="admin-editor-heading">
        <div>
          <h3>{week ? "Edit week" : "Create week"}</h3>
          <p>{week ? `ID · ${week.id}` : "New weeks begin in draft until you publish them."}</p>
        </div>
        {week && <Badge tone={statusTone(week.status)}>{statusName(week.status)}</Badge>}
      </div>
      <div className="admin-field-grid">
        <label>
          <span>Week number</span>
          <input
            type="number"
            min="1"
            step="1"
            value={values.number}
            onChange={(event) => set("number", event.target.value)}
            required
          />
        </label>
        <label>
          <span>Status</span>
          <select
            value={values.status}
            onChange={(event) => set("status", event.target.value as typeof values.status)}
          >
            {weekStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field-span">
          <span>Title</span>
          <input
            maxLength={120}
            value={values.title}
            onChange={(event) => set("title", event.target.value)}
            required
          />
        </label>
        <label>
          <span>Company</span>
          <input
            maxLength={120}
            value={values.company}
            onChange={(event) => set("company", event.target.value)}
            required
          />
        </label>
        <label>
          <span>Company logo URL</span>
          <input
            type="url"
            placeholder="https://…"
            value={values.companyLogoUrl}
            onChange={(event) => set("companyLogoUrl", event.target.value)}
          />
        </label>
        <label>
          <span>Starts at</span>
          <input
            type="datetime-local"
            value={values.startsAt}
            onChange={(event) => set("startsAt", event.target.value)}
            required
          />
        </label>
        <label>
          <span>Ends at</span>
          <input
            type="datetime-local"
            value={values.endsAt}
            onChange={(event) => set("endsAt", event.target.value)}
            required
          />
        </label>
        <label>
          <span>Failed submission penalty (minutes)</span>
          <input
            type="number"
            min="0"
            max="10000"
            step="1"
            value={values.penaltyMinutes}
            onChange={(event) => set("penaltyMinutes", event.target.value)}
            required
          />
        </label>
        <label className="admin-field-span">
          <span>Week description</span>
          <textarea
            rows={3}
            maxLength={5000}
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </label>
      </div>
      {(error || message) && (
        <p
          className={error ? "admin-form-error" : "admin-form-success"}
          role={error ? "alert" : "status"}
        >
          {error ?? message}
        </p>
      )}
      <div className="admin-editor-footer">
        {week?.createdAt && (
          <span>Created {new Date(millis(week.createdAt)).toLocaleDateString()}</span>
        )}
        <Button type="submit" size="sm" variant="primary" disabled={saving || busy}>
          {saving || busy ? "Saving…" : week ? "Save changes" : "Create draft"}
        </Button>
      </div>
    </form>
  );
}
