import { describe, expect, it } from "vitest";
import {
  BLUSH_PALETTE,
  BLUSH_TEXT_PAIRS,
  HERO_SCRIM_ALPHA,
  HERO_SCRIM_RGB,
  HERO_TINT_ALPHA,
  WIDE_HERO_SCRIM,
  WHITE,
  blend,
  contrastRatio,
  hexToRgb,
  relativeLuminance,
} from "./contrast";

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for equal colours", () => {
    expect(contrastRatio([0, 0, 0], WHITE)).toBeCloseTo(21, 5);
    expect(contrastRatio(WHITE, WHITE)).toBe(1);
  });
  it("matches the luminance of white", () => {
    expect(relativeLuminance(WHITE)).toBeCloseTo(1, 5);
  });
});

describe("home hero overlay", () => {
  // The brightest pixel a photo can have is pure white. If white text passes over the scrim
  // on a white pixel, it passes over every pixel of any hero photo.
  it("keeps white text at WCAG AA (4.5:1) over the worst-case photo pixel", () => {
    const worst = blend(HERO_SCRIM_RGB, HERO_SCRIM_ALPHA, WHITE);
    expect(contrastRatio(WHITE, worst)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(Object.entries(HERO_TINT_ALPHA))("keeps AA with the %s blush tint under the scrim", (_, tint) => {
    const tinted = blend(hexToRgb("#F0CFCD"), tint, WHITE);
    expect(contrastRatio(WHITE, blend(HERO_SCRIM_RGB, HERO_SCRIM_ALPHA, tinted))).toBeGreaterThanOrEqual(4.5);
  });
  it("uses the tested scrim strength behind the text of the desktop hero", () => {
    const full = `rgba(${HERO_SCRIM_RGB.join(",")},${HERO_SCRIM_ALPHA})`;
    expect(WIDE_HERO_SCRIM.tablet).toContain(`${full} 0, ${full} max(62%, 3.7em)`);
    expect(WIDE_HERO_SCRIM.desktop).toContain(`${full} min(30%, 50% - 2.7em), ${full} max(70%, 50% + 2.7em)`);
  });
  it("keeps the desktop hero unchanged at normal text size", () => {
    // [width, title font size] at the edges of each layout.
    for (const [width, em] of [[1024, 72], [1279, 72], [1280, 92], [1920, 92]] as const) {
      expect(width / 2 - 2.7 * em, `${width}px`).toBeGreaterThanOrEqual(width * 0.3);
    }
    for (const height of [768 / 1.5, 1023 / 1.5]) expect(3.7 * 72).toBeLessThanOrEqual(height * 0.62);
  });
  it("would fail on the template's plain blush background", () => {
    expect(contrastRatio(WHITE, hexToRgb("#F0CFCD"))).toBeLessThan(3);
  });
});

describe("showcase card description grey", () => {
  it("the template grey #9A9A9A fails AA on white", () => {
    expect(contrastRatio(hexToRgb("#9A9A9A"), WHITE)).toBeLessThan(4.5);
  });
  it("the grey we use, #6B6B6B, passes AA on white", () => {
    expect(contrastRatio(hexToRgb("#6B6B6B"), WHITE)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("hexToRgb", () => {
  it("parses #RRGGBB and rejects other input", () => {
    expect(hexToRgb("#F0CFCD")).toEqual([240, 207, 205]);
    expect(() => hexToRgb("pink")).toThrow();
  });
});

describe("blush palette of the customer screens", () => {
  it.each(BLUSH_TEXT_PAIRS)("%s text on %s passes WCAG AA (4.5:1)", (fg, bg) => {
    expect(contrastRatio(hexToRgb(BLUSH_PALETTE[fg]), hexToRgb(BLUSH_PALETTE[bg]))).toBeGreaterThanOrEqual(4.5);
  });
  it("outlines (non-text, e.g. input borders) reach 3:1 on white", () => {
    expect(contrastRatio(hexToRgb(BLUSH_PALETTE.outline), WHITE)).toBeGreaterThanOrEqual(3);
  });
});
