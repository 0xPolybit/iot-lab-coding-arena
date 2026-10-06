import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isKiitEmail, isVerifiedKiitGoogleIdentity } from "./authPolicy.js";

describe("KIIT authentication policy", () => {
  it("accepts the exact KIIT email domain case-insensitively", () => {
    assert.equal(isKiitEmail("student@kiit.ac.in"), true);
    assert.equal(isKiitEmail("student@KIIT.AC.IN"), true);
  });

  it("rejects lookalike and non-KIIT email domains", () => {
    assert.equal(isKiitEmail("student@gmail.com"), false);
    assert.equal(isKiitEmail("student@other.ac.in"), false);
    assert.equal(isKiitEmail("student@kiit.ac.in.attacker.test"), false);
    assert.equal(isKiitEmail("student@fakekiit.ac.in"), false);
    assert.equal(isKiitEmail(null), false);
  });

  it("requires a verified Google provider identity", () => {
    const identity = {
      email: "student@kiit.ac.in",
      emailVerified: true,
      providerIds: ["google.com"],
    };
    assert.equal(isVerifiedKiitGoogleIdentity(identity), true);
    assert.equal(isVerifiedKiitGoogleIdentity({ ...identity, emailVerified: false }), false);
    assert.equal(isVerifiedKiitGoogleIdentity({ ...identity, providerIds: ["password"] }), false);
  });
});
