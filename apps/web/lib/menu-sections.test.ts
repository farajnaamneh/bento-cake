import type { Cake, MenuSection } from "@bento/shared";
import { describe, expect, it } from "vitest";
import { groupCakesBySection, OTHER_SECTION_NAME, pickFeaturedCakes } from "./menu-sections";

const birthdays: MenuSection = { id: "00000000-0000-4000-8000-0000000000b1", name: "ימי הולדת" };
const kids: MenuSection = { id: "00000000-0000-4000-8000-0000000000b2", name: "לילדים" };
const love: MenuSection = { id: "00000000-0000-4000-8000-0000000000b3", name: "אהבה וזוגיות" };

function cake(n: number, sectionId: string | null): Cake {
  return {
    id: `00000000-0000-4000-8000-0000000000c${n}`,
    name: `עוגה ${n}`,
    description: "",
    sizeLabel: null,
    priceAgorot: 10000,
    imageUrl: null,
    allergens: null,
    extrasNote: null,
    sectionId,
  };
}

describe("groupCakesBySection (D-49)", () => {
  it("returns the groups in section order, keeping the cake order inside each group", () => {
    const cakes = [cake(1, kids.id), cake(2, birthdays.id), cake(3, kids.id), cake(4, birthdays.id)];
    const groups = groupCakesBySection(cakes, [birthdays, kids]);
    expect(groups.map((g) => g.name)).toEqual(["ימי הולדת", "לילדים"]);
    expect(groups[0]?.cakes.map((c) => c.name)).toEqual(["עוגה 2", "עוגה 4"]);
    expect(groups[1]?.cakes.map((c) => c.name)).toEqual(["עוגה 1", "עוגה 3"]);
  });

  it("hides a section that has no cakes", () => {
    const groups = groupCakesBySection([cake(1, kids.id)], [birthdays, kids, love]);
    expect(groups.map((g) => g.name)).toEqual(["לילדים"]);
  });

  it("puts cakes with no section, or an unknown section, last under 'עוד עוגות'", () => {
    const unknown = "00000000-0000-4000-8000-0000000000bf";
    const groups = groupCakesBySection([cake(1, null), cake(2, kids.id), cake(3, unknown)], [kids]);
    expect(groups.map((g) => g.name)).toEqual(["לילדים", OTHER_SECTION_NAME]);
    expect(groups.at(-1)?.cakes.map((c) => c.name)).toEqual(["עוגה 1", "עוגה 3"]);
  });

  it("returns one group with no heading when no cake has a section, like the old flat menu", () => {
    const cakes = [cake(1, null), cake(2, null)];
    const groups = groupCakesBySection(cakes, [birthdays]);
    expect(groups).toEqual([{ id: null, name: null, cakes }]);
  });

  it("returns no groups for an empty menu", () => {
    expect(groupCakesBySection([], [birthdays])).toEqual([]);
  });
});

describe("pickFeaturedCakes (home page row)", () => {
  it("takes the first cake of each section, then fills up in menu order", () => {
    const cakes = [cake(1, birthdays.id), cake(2, birthdays.id), cake(3, birthdays.id), cake(4, love.id), cake(5, null)];
    const names = pickFeaturedCakes(cakes, [birthdays, kids, love], 4).map((c) => c.name);
    expect(names).toEqual(["עוגה 1", "עוגה 4", "עוגה 5", "עוגה 2"]);
  });

  it("returns fewer when the menu is short, and none when it is empty", () => {
    expect(pickFeaturedCakes([cake(1, love.id)], [love], 4)).toHaveLength(1);
    expect(pickFeaturedCakes([], [love], 4)).toEqual([]);
  });
});
