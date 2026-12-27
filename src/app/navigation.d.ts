import type { UserRole } from "../types/models";

export type ShellNavId = "questions" | "events" | "leaderboard" | "admin" | "settings";
export type ShellNavGroup = "competition" | "admin" | "account";

export interface ShellNavigationItem {
  id: ShellNavId;
  shortcut?: string;
  to: string;
  label: string;
  group: ShellNavGroup;
}

export function navigationForRole(role: UserRole): ShellNavigationItem[];
