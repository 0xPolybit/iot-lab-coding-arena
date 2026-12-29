import assert from "node:assert/strict";
import test from "node:test";
import { desktopProblemPath, desktopProblemUrl } from "./desktopProblemUrl.ts";

test("desktop problem links round-trip sheet and legacy week routes", () => {
  for (const path of ["/sheet/company-adobe/question/two-sum", "/week/week-1/question/two-sum"]) {
    const url = desktopProblemUrl(path);
    assert.equal(url, `iotlab-coding-arena://open${path}`);
    assert.equal(desktopProblemPath(url!), path);
  }
});

test("desktop links accept only problem routes on the expected protocol and host", () => {
  assert.equal(desktopProblemUrl("/admin"), null);
  for (const url of [
    "https://open/sheet/company-adobe/question/two-sum",
    "iotlab-coding-arena://elsewhere/sheet/company-adobe/question/two-sum",
    "iotlab-coding-arena://open/admin",
    "iotlab-coding-arena://open/sheet/company-adobe/question/%2fadmin",
    "iotlab-coding-arena://open/sheet/company-adobe/question/two-sum?uid=example",
  ]) {
    assert.equal(desktopProblemPath(url), null);
  }
});
