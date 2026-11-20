import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Copy, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  createCompanySheet,
  deleteDraftCompanySheetSafely,
  duplicateCompanySheet,
  listAdminCompanySheets,
  updateCompanySheet,
  type NewCompanySheetInput,
} from "../../firebase/admin";
import type { CompanySheet, FirestoreDate, WeekStatus } from "../../types/models";

const sheetStatuses: { value: "draft" | "published"; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Available" },
];

function millis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

function canonicalStatus(sheet: CompanySheet): "draft" | "published" {
  return sheet.status === "draft" ? "draft" : "published";
}

function statusTone(status: WeekStatus): "strong" | "quiet" | "default" {
  if (status !== "draft" && status !== "archived") return "strong";
  if (status === "archived") return "default";
  return "quiet";
}

function statusName(status: WeekStatus): string {
  if (status === "archived") return "Archived";
  if (status === "draft") return "Draft";
  return "Available";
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
        aria-label={typeof label === "string" ? undefined : confirmLabel}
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
        variant="destructive"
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
    queryKey: ["admin-company-sheets"],
    queryFn: listAdminCompanySheets,
    staleTime: 30_000,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const selectedWeek = weeksQuery.data?.find((week) => week.id === selectedId) ?? null;
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-company-sheets"] }),
      queryClient.invalidateQueries({ queryKey: ["company-sheets-catalog"] }),
    ]);
  };
  const createMutation = useMutation({
    mutationFn: (input: NewCompanySheetInput) => createCompanySheet(input, user!.uid),
    onSuccess: async (id) => {
      setSelectedId(id);
      await refresh();
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ weekId, input }: { weekId: string; input: Partial<NewCompanySheetInput> }) =>
      updateCompanySheet(weekId, input, user!.uid),
    onSuccess: refresh,
  });
  const duplicateMutation = useMutation({
    mutationFn: (weekId: string) => duplicateCompanySheet(weekId, user!.uid),
    onSuccess: async (id) => {
      setSelectedId(id);
      await refresh();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (weekId: string) => deleteDraftCompanySheetSafely(weekId, user!.uid),
    onSuccess: async (_, weekId) => {
      setSelectedId((current) => (current === weekId ? null : current));
      await refresh();
    },
  });
  function changeVisibility(week: CompanySheet) {
    setActionError(null);
    const status = week.status === "draft" ? "published" : "draft";
    updateMutation.mutate({ weekId: week.id, input: { status } });
  }

  async function saveWeek(input: NewCompanySheetInput) {
    if (!user) throw new Error("Your administrator session has expired. Sign in again.");
    if (selectedWeek) {
      await updateCompanySheet(selectedWeek.id, input, user.uid);
      await refresh();
      return selectedWeek.id;
    }
    return createMutation.mutateAsync(input);
  }

  return (
    <section className="admin-management" aria-labelledby="sheets-title">
      <header className="admin-management-heading">
        <div>
          <h2 id="sheets-title">Company sheets</h2>
          <p>Organize company interview problems and make each sheet available at any time.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => setSelectedId(null)}
            aria-label="Create company sheet"
          >
            <Plus size={14} /> New sheet
          </Button>
        </div>
      </header>
      {weeksQuery.isError && (
        <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />
      )}
      <div className="admin-split-view">
        <div className="admin-record-list" aria-label="Existing company sheets">
          {weeksQuery.isPending ? (
            <p className="admin-list-hint" role="status">
              Loading company sheets…
            </p>
          ) : weeksQuery.data?.length ? (
            weeksQuery.data.map((week) => (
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
                  <span className="admin-record-title">{week.title}</span>
                  <span className="admin-record-subtitle">{week.company}</span>
                  <Badge tone={statusTone(week.status)}>{statusName(week.status)}</Badge>
                </button>
                <div className="admin-record-actions">
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Edit company sheet"
                    aria-label={`Edit ${week.title}`}
                    onClick={() => setSelectedId(week.id)}
                  >
                    <Pencil size={13} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Duplicate company sheet"
                    aria-label={`Duplicate ${week.title}`}
                    disabled={duplicateMutation.isPending}
                    onClick={() => duplicateMutation.mutate(week.id)}
                  >
                    <Copy size={13} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title={week.status === "draft" ? "Publish sheet" : "Unpublish sheet"}
                    aria-label={
                      week.status === "draft" ? `Publish ${week.title}` : `Unpublish ${week.title}`
                    }
                    disabled={updateMutation.isPending || week.status === "archived"}
                    onClick={() => changeVisibility(week)}
                  >
                    {week.status === "draft" ? <Eye size={13} /> : <EyeOff size={13} />}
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
              No company sheets yet. Create one to start adding interview problems.
            </p>
          )}
        </div>
        <div className="admin-editor-panel">
          <WeekEditor
            key={selectedWeek?.id ?? "new-company-sheet"}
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
  week: CompanySheet | null;
  busy: boolean;
  onSave: (input: NewCompanySheetInput) => Promise<string | void>;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState(() => ({
    title: week?.title ?? "",
    company: week?.company ?? "IoT Lab",
    companyLogoUrl: week?.companyLogoUrl ?? "",
    description: week?.description ?? "",
    status: week ? canonicalStatus(week) : "draft",
  }));

  function set<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (!values.title.trim() || !values.company.trim()) {
      setError("Enter a title and company before saving.");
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
        title: values.title.trim(),
        company: values.company.trim(),
        companyLogoUrl: logo || null,
        description: values.description.trim(),
        status: values.status,
      });
      setMessage(week ? "Company sheet updated." : "Company sheet created as a draft.");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "The company sheet could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-entity-form" onSubmit={(event) => void submit(event)}>
      <div className="admin-editor-heading">
        <div>
          <h3>{week ? "Edit company sheet" : "Create company sheet"}</h3>
          <p>{week ? `ID · ${week.id}` : "New sheets begin in draft until you publish them."}</p>
        </div>
        {week && <Badge tone={statusTone(week.status)}>{statusName(week.status)}</Badge>}
      </div>
      <div className="admin-field-grid">
        <label>
          <span>Status</span>
          <select
            value={values.status}
            onChange={(event) => set("status", event.target.value as typeof values.status)}
          >
            {sheetStatuses.map((status) => (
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
          <span>Sheet description</span>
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
          {saving || busy ? "Saving…" : week ? "Save changes" : "Create draft sheet"}
        </Button>
      </div>
    </form>
  );
}
