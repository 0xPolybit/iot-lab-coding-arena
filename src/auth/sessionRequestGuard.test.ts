import assert from "node:assert/strict";
import test from "node:test";
import { createSessionRequestGuard } from "./sessionRequestGuard.ts";

test("stale async auth work is invalidated when a newer identity event arrives", () => {
  const guard = createSessionRequestGuard();
  const firstIdentity = guard.begin();
  const secondIdentity = guard.begin();

  assert.equal(guard.isCurrent(firstIdentity), false);
  assert.equal(guard.isCurrent(secondIdentity), true);
  guard.invalidate();
  assert.equal(guard.isCurrent(secondIdentity), false);
});
