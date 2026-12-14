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
