import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { ToastContext, type ToastInput, type ToastTone } from "./toastContext";

interface Toast extends ToastInput {
  id: string;
  tone: ToastTone;
}

const icons = { success: CheckCircle2, error: AlertCircle, info: Info };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((input: ToastInput) => {
    const id = `toast-${Date.now()}-${nextId.current++}`;
    const toast: Toast = { ...input, id, tone: input.tone ?? "info" };
    setToasts((current) => [...current.slice(-3), toast]);
  }, []);

  const value = { pushToast, dismissToast };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-label="Notifications">
        {toasts.map((toast) => {
          const Icon = icons[toast.tone];
          return (
            <ToastItem
              key={toast.id}
              toast={toast}
              icon={<Icon size={17} aria-hidden="true" />}
              dismiss={dismissToast}
            />
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  icon,
  dismiss,
}: {
  toast: Toast;
  icon: ReactNode;
  dismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timeout = window.setTimeout(
      () => dismiss(toast.id),
      toast.tone === "error" ? 7000 : 4800,
    );
    return () => window.clearTimeout(timeout);
  }, [dismiss, toast.id, toast.tone]);

  return (
    <div
      className={`toast-item toast-${toast.tone}`}
      role={toast.tone === "error" ? "alert" : "status"}
    >
      <span className="toast-icon">{icon}</span>
      <span className="toast-copy">
        <strong>{toast.title}</strong>
        {toast.message && <span>{toast.message}</span>}
      </span>
      <button
        className="toast-dismiss"
        type="button"
        aria-label={`Dismiss notification: ${toast.title}`}
        title={`Dismiss notification: ${toast.title}`}
        onClick={() => dismiss(toast.id)}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
