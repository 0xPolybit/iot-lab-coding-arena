import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const badgeColor = {
  default: "border-line text-muted",
  signal: "border-signal/35 bg-signal/10 text-signal",
  warning: "border-amber/35 bg-amber/10 text-amber",
  danger: "border-danger/35 bg-danger/10 text-danger",
  quiet: "border-transparent bg-raised text-faint",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof badgeColor;
}

export function Badge({ className, tone = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "badge inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none",
        badgeColor[tone],
        className,
      )}
      {...props}
    />
  );
}
