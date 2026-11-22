import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compareAppVersions, isUpdateAvailable, parseAppVersion } from "./appVersion.ts";

function compare(left: string, right: string): number {
  const parsedLeft = parseAppVersion(left);
  const parsedRight = parseAppVersion(right);
  assert.ok(parsedLeft && parsedRight, `${left} and ${right} must both parse`);
  return compareAppVersions(parsedLeft, parsedRight);
}

describe("parseAppVersion", () => {
  it("reads plain and v-prefixed release versions", () => {
    assert.deepEqual(parseAppVersion("0.2.0"), { major: 0, minor: 2, patch: 0, prerelease: [] });
    assert.deepEqual(parseAppVersion("v0.2.0"), { major: 0, minor: 2, patch: 0, prerelease: [] });
    assert.deepEqual(parseAppVersion("  v10.0.3 "), {
      major: 10,
      minor: 0,
      patch: 3,
      prerelease: [],
    });
  });

  it("keeps prerelease identifiers and ignores build metadata", () => {
    assert.deepEqual(parseAppVersion("1.0.0-rc.1+build.7"), {
      major: 1,
      minor: 0,
      patch: 0,
      prerelease: ["rc", "1"],
    });
  });

  it("rejects values that are not semantic versions", () => {
    const invalid = [
      "",
      "v",
      "latest",
      "1.2",
      "1.2.3.4",
      "01.2.3",
      "1.2.x",
      "1.2.3-",
      "1.2.3-01",
      "1.2.3+",
    ];
    for (const value of invalid) {
      assert.equal(parseAppVersion(value), null, `"${value}" should not parse`);
    }
  });
});

describe("compareAppVersions", () => {
  it("compares numeric parts as numbers, not as text", () => {
    assert.equal(compare("0.10.0", "0.9.0"), 1);
    assert.equal(compare("1.0.0", "0.99.99"), 1);
    assert.equal(compare("0.2.0", "0.2.0"), 0);
    assert.equal(compare("0.2.0", "0.10.0"), -1);
  });

  it("ranks a release above its own prereleases", () => {
    assert.equal(compare("0.2.0", "0.2.0-rc.1"), 1);
    assert.equal(compare("0.2.0-rc.1", "0.2.0"), -1);
  });

  it("follows the SemVer prerelease precedence order", () => {
    const ordered = [
      "1.0.0-alpha",
      "1.0.0-alpha.1",
      "1.0.0-alpha.beta",
      "1.0.0-beta",
      "1.0.0-beta.2",
      "1.0.0-beta.11",
      "1.0.0-rc.1",
      "1.0.0",
    ];
    for (let index = 0; index < ordered.length - 1; index += 1) {
      const lower = ordered[index];
      const higher = ordered[index + 1];
      assert.equal(compare(lower, higher), -1, `${lower} should rank below ${higher}`);
      assert.equal(compare(higher, lower), 1, `${higher} should rank above ${lower}`);
    }
  });
});

describe("isUpdateAvailable", () => {
  it("is false when the running version matches the latest release", () => {
    assert.equal(isUpdateAvailable("0.2.0", "v0.2.0"), false);
  });

  it("is true when the latest release is newer", () => {
    assert.equal(isUpdateAvailable("0.2.0", "v0.2.1"), true);
    assert.equal(isUpdateAvailable("0.9.9", "v0.10.0"), true);
    assert.equal(isUpdateAvailable("0.2.0-rc.1", "v0.2.0"), true);
  });

  it("is false when the running build is ahead of the latest release", () => {
    assert.equal(isUpdateAvailable("0.3.0", "v0.2.0"), false);
  });

  it("treats a prerelease tag as older than the release it precedes", () => {
    // SemVer ranks 0.1.1-patch2 below 0.1.1, so that tag does not signal an update to 0.1.1.
    assert.equal(isUpdateAvailable("0.1.1", "v0.1.1-patch2"), false);
  });

  it("returns null when either version cannot be read", () => {
    assert.equal(isUpdateAvailable("dev", "v0.2.0"), null);
    assert.equal(isUpdateAvailable("0.2.0", "release-latest"), null);
  });
});
