import { expect, it } from "vitest";
import { WIDE_LAYOUT } from "./wide-layout";

// Going live is a decision of its own: change this test together with SWITCHED_ON.
it("the desktop layout is switched off", () => {
  expect(WIDE_LAYOUT).toBe(false);
});
