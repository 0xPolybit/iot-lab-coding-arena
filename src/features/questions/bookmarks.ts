export const problemBookmarksStorageKey = (uid: string) =>
  `coding-arena:bookmarks:${encodeURIComponent(uid)}`;

export function problemBookmarkKey(sheetId: string, questionId: string): string {
  return `${sheetId}/${questionId}`;
}

export function readProblemBookmarks(uid: string): string[] {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(problemBookmarksStorageKey(uid)) ?? "[]",
    );
    return Array.isArray(saved) && saved.every((item) => typeof item === "string") ? saved : [];
  } catch {
    return [];
  }
}

export function writeProblemBookmarks(uid: string, bookmarks: string[]): boolean {
  try {
    window.localStorage.setItem(problemBookmarksStorageKey(uid), JSON.stringify(bookmarks));
    return true;
  } catch {
    return false;
  }
}
