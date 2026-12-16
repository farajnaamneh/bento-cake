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
    expect(WIDE_HERO_SCRIM.tablet).toContain(`${full} 0, ${full} 62%`);
    expect(WIDE_HERO_SCRIM.desktop).toContain(`${full} 30%, ${full} 70%`);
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
