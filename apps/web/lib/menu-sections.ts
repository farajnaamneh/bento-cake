import type { Cake, MenuSection } from "@bento/shared";

// Menu sections (D-49): group the menu cakes under their section headings.

/** Heading for cakes that have no section, or whose section is not in the list. */
export const OTHER_SECTION_NAME = "עוד עוגות";

export type MenuGroup = {
  /** Section id, or null for the "other cakes" group and for the plain list. */
  id: string | null;
  /** Heading to show, or null for a plain list with no heading. */
  name: string | null;
  cakes: Cake[];
};

/**
 * Groups cakes by section, in section order, keeping the cake order inside each group.
 * Sections with no cakes are left out. Cakes with no known section come last, under
 * OTHER_SECTION_NAME. If no cake has a known section, returns one group with no
 * heading, so the menu looks like a plain list.
 */
export function groupCakesBySection(cakes: Cake[], sections: MenuSection[]): MenuGroup[] {
  if (cakes.length === 0) return [];

  const bySection = new Map<string, Cake[]>(sections.map((s) => [s.id, []]));
  const other: Cake[] = [];
  for (const cake of cakes) {
    const group = cake.sectionId === null ? undefined : bySection.get(cake.sectionId);
    if (group) group.push(cake);
    else other.push(cake);
  }

  const groups: MenuGroup[] = sections
    .map((s) => ({ id: s.id, name: s.name, cakes: bySection.get(s.id) ?? [] }))
    .filter((g) => g.cakes.length > 0);

  if (groups.length === 0) return [{ id: null, name: null, cakes: other }];
  if (other.length > 0) groups.push({ id: null, name: OTHER_SECTION_NAME, cakes: other });
  return groups;
}

/**
 * Cakes for the home page row: the first cake of each section (in section order) first, so the row
 * shows the range, then the next cakes in menu order, up to `count`. Works on the plain list too.
 */
export function pickFeaturedCakes(cakes: Cake[], sections: MenuSection[], count: number): Cake[] {
  const groups = groupCakesBySection(cakes, sections);
  const firsts = groups.flatMap((g) => g.cakes.slice(0, 1));
  const chosen = new Set(firsts.map((c) => c.id));
  const rest = groups.flatMap((g) => g.cakes).filter((c) => !chosen.has(c.id));
  return [...firsts, ...rest].slice(0, count);
}
