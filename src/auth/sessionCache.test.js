import assert from "node:assert/strict";
import test from "node:test";
import { clearQueryCacheIfIdentityChanged } from "./sessionCache.js";

test("clears account data when signing in or out", () => {
  let clears = 0;
  const queryClient = { clear: () => clears++ };

  assert.equal(clearQueryCacheIfIdentityChanged(queryClient, null, "student-a"), true);
  assert.equal(clearQueryCacheIfIdentityChanged(queryClient, "student-a", null), true);
  assert.equal(clears, 2);
});

test("clears account data when a different user signs in", () => {
  let clears = 0;
  const queryClient = { clear: () => clears++ };

  assert.equal(clearQueryCacheIfIdentityChanged(queryClient, "student-a", "student-b"), true);
  assert.equal(clears, 1);
});

test("preserves cache during a refresh of the same user's session", () => {
  let clears = 0;
  const queryClient = { clear: () => clears++ };

  assert.equal(clearQueryCacheIfIdentityChanged(queryClient, "student-a", "student-a"), false);
  assert.equal(clears, 0);
});
