import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { WarningCircleIcon, CheckCircleIcon, InfoIcon, XIcon } from "@phosphor-icons/react";
import { ToastContext, type ToastInput, type ToastTone } from "./toastContext";
import { remainingAfterPause } from "../lib/toastTimer";

interface Toast extends ToastInput {
  id: string;
  tone: ToastTone;
}

const icons = { success: CheckCircleIcon, error: WarningCircleIcon, info: InfoIcon };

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
  const duration = toast.tone === "error" ? 7000 : 4800;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(() => document.visibilityState === "hidden");
  const paused = hovered || focused || hidden;
  const remainingMs = useRef(duration);
  const startedAt = useRef(0);

  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const timeout = window.setTimeout(() => dismiss(toast.id), remainingMs.current);
    return () => {
      window.clearTimeout(timeout);
      remainingMs.current = remainingAfterPause(remainingMs.current, startedAt.current, Date.now());
    };
  }, [paused, dismiss, toast.id, duration]);

  return (
    <div
      className={`toast-item toast-${toast.tone}`}
      role={toast.tone === "error" ? "alert" : "status"}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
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
        <XIcon size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
