const competitionItems = [
  { id: "questions", to: "/questions", label: "Weekly Questions", group: "competition" },
  { id: "leaderboard", to: "/leaderboard", label: "Leaderboard", group: "competition" },
];

const accountItem = { id: "settings", to: "/settings", label: "Settings", group: "account" };
const adminItem = { id: "admin", to: "/admin", label: "Admin", group: "admin" };

export function navigationForRole(role) {
  return [...competitionItems, ...(role === "admin" ? [adminItem] : []), accountItem];
}
