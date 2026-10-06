import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}

export function formatShortDate(value: Date | { toDate: () => Date }): string {
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(date);
}
