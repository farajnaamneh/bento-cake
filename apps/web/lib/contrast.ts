// WCAG 2.2 contrast helpers, used to guard the home hero overlay (white text on a tinted photo).

/** An sRGB colour, each channel 0–255. */
export type Rgb = readonly [number, number, number];

export const WHITE: Rgb = [255, 255, 255];

/** Dark rose layer behind the hero text (Frame B, approved mockup). */
export const HERO_SCRIM_RGB: Rgb = [122, 40, 52];
/** Opacity of HERO_SCRIM_RGB over the hero photo where the text sits. */
export const HERO_SCRIM_ALPHA = 0.78;

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance([r, g, b]: Rgb): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Colour of `fg` painted with opacity `alpha` over `bg` (source-over). */
export function blend(fg: Rgb, alpha: number, bg: Rgb): Rgb {
  const mix = (f: number, b: number) => Math.round(f * alpha + b * (1 - alpha));
  return [mix(fg[0], bg[0]), mix(fg[1], bg[1]), mix(fg[2], bg[2])];
}

/** "#RRGGBB" → Rgb. */
export function hexToRgb(hex: string): Rgb {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`Not a #RRGGBB colour: ${hex}`);
  return [parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16)];
}

/** CSS rgba() for the hero scrim at a given share of its full opacity. */
export function heroScrimCss(opacityShare = 1): string {
  const [r, g, b] = HERO_SCRIM_RGB;
  return `rgba(${r},${g},${b},${HERO_SCRIM_ALPHA * opacityShare})`;
}

/** Template blush laid over the hero photo, under the scrim: stronger on phones than on the desktop hero. */
export const HERO_TINT_ALPHA = { phone: 0.35, wide: 0.12 } as const;

/**
 * Scrims of the desktop hero (D-51). The text must stay inside the full-strength part:
 * up to 1023px the top 62% of the hero, from 1024px the middle 40% of its width.
 * 1em is the hero title's font size. The em limits only take over when the visitor enlarges the text,
 * so the full-strength part grows with it. The layers must have the same font size as the title.
 */
export const WIDE_HERO_SCRIM = {
  tablet: `linear-gradient(to bottom, ${heroScrimCss()} 0, ${heroScrimCss()} max(62%, 3.7em), ${heroScrimCss(0)} max(92%, 30% + 3.7em))`,
  desktop: `linear-gradient(to right, ${heroScrimCss(0)} min(10%, 30% - 2.7em), ${heroScrimCss()} min(30%, 50% - 2.7em), ${heroScrimCss()} max(70%, 50% + 2.7em), ${heroScrimCss(0)} max(90%, 70% + 2.7em))`,
} as const;

/**
 * Blush palette of the customer screens (app/globals.css, `.blush`). Keep both in step:
 * lib/contrast.test.ts checks that every text/background pair below meets WCAG AA.
 */
export const BLUSH_PALETTE = {
  white: "#FFFFFF",
  ink: "#1A1A1A",
  muted: "#616161",
  rose: "#8C3A4B",
  roseInk: "#4E1F28",
  blush: "#F0CFCD",
  blushSoft: "#F6E1E0",
  tintLow: "#FBF3F2",
  tint: "#F7ECEB",
  tintHigh: "#F3E4E3",
  tertiary: "#5B4A4C",
  tertiaryContainer: "#EDE3E3",
  outline: "#8A7A7C",
} as const;

type BlushColor = keyof typeof BLUSH_PALETTE;

/** Text colour on background colour, as used on the customer screens. All need 4.5:1. */
export const BLUSH_TEXT_PAIRS: ReadonlyArray<readonly [BlushColor, BlushColor]> = [
  ["ink", "white"],
  ["ink", "tintLow"],
  ["ink", "tint"],
  ["ink", "tintHigh"],
  ["muted", "white"],
  ["muted", "tintLow"],
  ["muted", "tint"],
  ["rose", "white"],
  ["rose", "tintLow"],
  ["white", "rose"],
  ["roseInk", "blush"],
  ["roseInk", "blushSoft"],
  ["roseInk", "white"],
  ["tertiary", "white"],
  ["tertiary", "tertiaryContainer"],
];
