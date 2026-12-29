const scheme = "iotlab-coding-arena:";
const problemPath = /^\/(?:sheet|week)\/[a-z0-9-]+\/question\/[a-z0-9-]+$/;

export function desktopProblemUrl(path: string): string | null {
  return problemPath.test(path) ? `${scheme}//open${path}` : null;
}

export function desktopProblemPath(link: string): string | null {
  const prefix = `${scheme}//open`;
  if (!link.startsWith(prefix)) return null;
  const path = link.slice(prefix.length);
  return problemPath.test(path) ? path : null;
}
