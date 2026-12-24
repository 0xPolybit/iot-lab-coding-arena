// Crumbs for the window title bar. The last crumb is the current page and is never a link.

export const QUESTIONS_BANK_CRUMB = Object.freeze({ label: "Problems Bank", to: "/questions" });

const QUESTION_ROUTE = /^\/(?:sheet|week)\/[^/]+\/question\/[^/]+$/;

function normalisePath(pathname) {
  return String(pathname ?? "").replace(/\/+$/, "") || "/";
}

/**
 * The trail a route shows before its page registers its own crumbs. A problem workspace shows
 * "Problem" until its company and title have loaded.
 */
export function routeTrail(pathname) {
  const path = normalisePath(pathname);
  if (path === "/questions" || path.startsWith("/questions/")) return [QUESTIONS_BANK_CRUMB];
  if (QUESTION_ROUTE.test(path)) return [QUESTIONS_BANK_CRUMB, { label: "Problem" }];
  if (path === "/arena") return [QUESTIONS_BANK_CRUMB, { label: "Workspace" }];
  if (path === "/events") return [{ label: "Events" }];
  if (path === "/leaderboard") return [{ label: "Leaderboard" }];
  if (path === "/profile" || path.startsWith("/profile/")) return [{ label: "Profile" }];
  if (path === "/settings") return [{ label: "Settings" }];
  if (path === "/admin") return [{ label: "Admin" }];
  return [];
}

/** The crumbs a company or question page registers once its data has loaded. */
export function bankTrail({ company, companyPath, title } = {}) {
  const crumbs = [QUESTIONS_BANK_CRUMB];
  if (company) crumbs.push(companyPath ? { label: company, to: companyPath } : { label: company });
  if (title) crumbs.push({ label: title });
  return crumbs;
}
