import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {icon}
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Could not load this data",
  error,
  retry,
}: {
  title?: string;
  error: Error;
  retry: () => void;
}) {
  return (
    <div className="error-state" role="alert">
      <div>
        <strong>{title}</strong>
        <p>{error.message}</p>
      </div>
      <button className="text-action" type="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
