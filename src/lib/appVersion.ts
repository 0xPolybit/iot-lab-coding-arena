// Semantic version helpers for the About dialog's update check. Precedence follows SemVer 2.0.0:
// the numeric core is compared first, a release ranks above its own prereleases, and build
// metadata is ignored. This file has no imports, so the Node unit tests can load it directly.

export interface AppVersion {
  major: number;
  minor: number;
  patch: number;
  /** Dot-separated prerelease identifiers, such as ["rc", "1"]. Empty for a release. */
  prerelease: string[];
}

// The official SemVer pattern, with an optional leading "v" as used by Git tags such as v0.2.0.
const SEMVER_PATTERN =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

/** Reads "0.2.0", "v0.2.0" or "1.0.0-rc.1+build.7". Returns null for anything else. */
export function parseAppVersion(value: string): AppVersion | null {
  const match = SEMVER_PATTERN.exec(value.trim());
  if (!match) return null;
  const [, major, minor, patch, prerelease] = match;
  return {
    major: Number(major),
    minor: Number(minor),
    patch: Number(patch),
    prerelease: prerelease ? prerelease.split(".") : [],
  };
}

/** Returns -1, 0 or 1 when `left` is lower than, equal to, or higher than `right`. */
export function compareAppVersions(left: AppVersion, right: AppVersion): -1 | 0 | 1 {
  const core =
    compareNumbers(left.major, right.major) ||
    compareNumbers(left.minor, right.minor) ||
    compareNumbers(left.patch, right.patch);
  if (core !== 0) return core;

  const leftIsRelease = left.prerelease.length === 0;
  const rightIsRelease = right.prerelease.length === 0;
  if (leftIsRelease || rightIsRelease) {
    if (leftIsRelease === rightIsRelease) return 0;
    return leftIsRelease ? 1 : -1;
  }

  const length = Math.max(left.prerelease.length, right.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    // When every shared identifier is equal, the longer list ranks higher.
    if (index >= left.prerelease.length) return -1;
    if (index >= right.prerelease.length) return 1;
    const result = compareIdentifiers(left.prerelease[index], right.prerelease[index]);
    if (result !== 0) return result;
  }
  return 0;
}

/**
 * True when `latest` is newer than `current`. Returns null when either value is not a semantic
 * version, so the caller can report "could not check" instead of guessing.
 */
export function isUpdateAvailable(current: string, latest: string): boolean | null {
  const running = parseAppVersion(current);
  const published = parseAppVersion(latest);
  if (!running || !published) return null;
  return compareAppVersions(published, running) === 1;
}

function compareNumbers(left: number, right: number): -1 | 0 | 1 {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function compareIdentifiers(left: string, right: string): -1 | 0 | 1 {
  const leftNumeric = /^\d+$/.test(left);
  const rightNumeric = /^\d+$/.test(right);
  // Numeric identifiers rank below alphanumeric ones.
  if (leftNumeric !== rightNumeric) return leftNumeric ? -1 : 1;
  // Numeric identifiers have no leading zeros, so a longer one is a larger number.
  if (leftNumeric && left.length !== right.length) return left.length < right.length ? -1 : 1;
  if (left === right) return 0;
  return left < right ? -1 : 1;
}
