// Desktop layout of the customer screens (D-51). It is built switched off, and SWITCHED_ON is the only
// line to change when it goes live (or has to go back). For local work: NEXT_PUBLIC_WIDE_LAYOUT=1.
const SWITCHED_ON = false;

/**
 * True: <CustomerScreen> adds the `wide` class, which turns on the `wide:` utilities of app/globals.css.
 * Extra elements and media files of the desktop layout must also check this, so nothing is sent while it is off.
 */
export const WIDE_LAYOUT: boolean = SWITCHED_ON || process.env.NEXT_PUBLIC_WIDE_LAYOUT === "1";

/** Same width as the `wide:` utilities. Below it the phone layout is used. */
export const WIDE_QUERY = "(min-width: 48rem)";

/** Full-width band whose content stays within 1200px. */
export const wideBand =
  "wide:px-[max(24px,calc((100%-1200px)/2))] wide-lg:px-[max(32px,calc((100%-1200px)/2))]";

/**
 * Same, for the order pages (date, cake, checkout): one centred column within 640px up to 1023px,
 * and two columns within 1040px from 1024px (plan, section b).
 */
export const wideFlowBand =
  "wide:px-[max(24px,calc((100%-640px)/2))] wide-lg:px-[max(32px,calc((100%-1040px)/2))]";

/** Same, for one centred column: the order confirmation, and the order pages below 1024px. */
export const wideNarrowBand = "wide:px-[max(24px,calc((100%-640px)/2))]";

/** Same, for the text of the legal pages: one column within 720px. */
export const wideTextBand = "wide:px-[max(24px,calc((100%-720px)/2))]";
