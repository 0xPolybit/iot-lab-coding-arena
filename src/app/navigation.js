const competitionItems = [
  {
    id: "questions",
    shortcut: "Alt+1",
    to: "/questions",
    label: "Problems Bank",
    group: "competition",
  },
  { id: "events", shortcut: "Alt+2", to: "/events", label: "Events", group: "competition" },
  {
    id: "leaderboard",
    shortcut: "Alt+3",
    to: "/leaderboard",
    label: "Leaderboard",
    group: "competition",
  },
];

const accountItem = {
  id: "settings",
  shortcut: "Alt+4",
  to: "/settings",
  label: "Settings",
  group: "account",
};
const adminItem = { id: "admin", to: "/admin", label: "Admin", group: "admin" };

export function navigationForRole(role) {
  return [...competitionItems, ...(role === "admin" ? [adminItem] : []), accountItem];
}
