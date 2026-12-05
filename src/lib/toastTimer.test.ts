import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { remainingAfterPause } from "./toastTimer.ts";

describe("remainingAfterPause", () => {
  it("keeps the time that was left when the pause began", () => {
    assert.equal(remainingAfterPause(4800, 1000, 1500), 4300);
  });

  it("never returns a negative duration", () => {
    assert.equal(remainingAfterPause(100, 0, 500), 0);
  });
});
