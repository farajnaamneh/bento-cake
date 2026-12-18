// Menu API tests against the real test database (bento_test), rebuilt by src/test/global-setup.ts.
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cakeListResponseSchema, cakeResponseSchema } from "@bento/shared";
import { createApp } from "../app";
import { createPrismaClient, getPrisma, type PrismaClient } from "../db";
import { DEMO_CAKES, DEMO_SECTIONS, seedDemoData } from "../seed/demo-seed";
import { assertIsTestDatabase, testDatabaseUrl } from "../test/test-db";

const url = testDatabaseUrl();

// Extra rows for this file only; removed in afterAll so other DB tests still see the plain seed.
const NO_IMAGE_ID = "00000000-0000-4000-8000-0000000000a1";
const INACTIVE_ID = "00000000-0000-4000-8000-0000000000a2";

describe.skipIf(!url)("cakes API (bento_test)", () => {
  let prisma: PrismaClient;
  let server: Server;
  let baseUrl: string;

  async function get(path: string) {
    const res = await fetch(`${baseUrl}/api${path}`);
    return { status: res.status, body: (await res.json()) as unknown };
  }

  beforeAll(async () => {
    const testUrl = url ?? "";
    assertIsTestDatabase(testUrl);
    // The routes use the shared client, which reads DATABASE_URL on first use.
    process.env.DATABASE_URL = testUrl;

    prisma = createPrismaClient(testUrl);
    await seedDemoData(prisma);
    await prisma.cake.deleteMany({ where: { id: { in: [NO_IMAGE_ID, INACTIVE_ID] } } });

    server = createApp().listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await prisma.cake.deleteMany({ where: { id: { in: [NO_IMAGE_ID, INACTIVE_ID] } } });
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
    await getPrisma().$disconnect();
  });

  it("lists the 9 products in menu order, each with price in agorot and a size only where it has one", async () => {
    const { status, body } = await get("/cakes");
    expect(status).toBe(200);
    const { cakes } = cakeListResponseSchema.parse(body);
    expect(cakes).toHaveLength(9);
    expect(cakes.map((c) => c.priceAgorot)).toEqual([35000, 30000, 25000, 15000, 15000, 21000, 10000, 20000, 7000]);
    expect(cakes.map((c) => c.sizeLabel)).toEqual(['קוטר 22 ס"מ', 'קוטר 20 ס"מ', null, null, null, "30 יחידות", null, null, null]);
    expect(cakes.filter((c) => c.extrasNote).map((c) => c.extrasNote)).toEqual(["תוספות אחרות בתוספת תשלום"]);
    for (const cake of cakes) {
      expect(Number.isInteger(cake.priceAgorot)).toBe(true);
      expect(cake.allergens).toBeNull();
    }
  });

  it("returns only the public fields", async () => {
    const { body } = await get("/cakes");
    const first = (body as { cakes: Record<string, unknown>[] }).cakes[0] ?? {};
    expect(Object.keys(first).sort()).toEqual(
      ["allergens", "description", "extrasNote", "id", "imageUrl", "name", "priceAgorot", "sectionId", "sizeLabel"].sort(),
    );
  });

  it("lists the active menu sections in order, with only id and name", async () => {
    const { sections } = cakeListResponseSchema.parse((await get("/cakes")).body);
    expect(sections.map((s) => s.name)).toEqual(DEMO_SECTIONS.map((s) => s.name));
    const first = (await get("/cakes")).body as { sections: Record<string, unknown>[] };
    expect(Object.keys(first.sections[0] ?? {}).sort()).toEqual(["id", "name"]);
  });

  it("gives every seeded cake the section it belongs to", async () => {
    const { cakes, sections } = cakeListResponseSchema.parse((await get("/cakes")).body);
    const sectionIds = new Set(sections.map((s) => s.id));
    for (const cake of cakes) {
      expect(cake.sectionId).not.toBeNull();
      expect(sectionIds.has(cake.sectionId ?? "")).toBe(true);
    }
  });

  it("hides an inactive section, and its cakes come back with no section", async () => {
    const section = DEMO_SECTIONS[0];
    await prisma.menuSection.update({ where: { id: section.id }, data: { isActive: false } });
    try {
      const { cakes, sections } = cakeListResponseSchema.parse((await get("/cakes")).body);
      expect(sections.map((s) => s.id)).not.toContain(section.id);
      const inHidden: string[] = DEMO_CAKES.filter((c) => c.sectionId === section.id).map((c) => c.id);
      expect(inHidden.length).toBeGreaterThan(0);
      for (const cake of cakes.filter((c) => inHidden.includes(c.id))) {
        expect(cake.sectionId).toBeNull();
      }
      const one = cakeResponseSchema.parse((await get(`/cakes/${inHidden[0]}`)).body);
      expect(one.cake.sectionId).toBeNull();
    } finally {
      await prisma.menuSection.update({ where: { id: section.id }, data: { isActive: true } });
    }
  });

  it("still lists a cake with no image and no size, with those fields null, and serves it by id", async () => {
    await prisma.cake.create({
      data: {
        id: NO_IMAGE_ID,
        name: "עוגת בדיקה בלי תמונה",
        description: "בדיקה",
        sizeLabel: null,
        priceAgorot: 10000,
        imageUrl: null,
        allergens: null,
        extrasNote: "שורת בדיקה",
        sortOrder: 99,
      },
    });

    const list = cakeListResponseSchema.parse((await get("/cakes")).body);
    const listed = list.cakes.find((c) => c.id === NO_IMAGE_ID);
    expect(listed).toMatchObject({ imageUrl: null, allergens: null, sizeLabel: null, extrasNote: "שורת בדיקה" });
    expect(list.cakes.at(-1)?.id).toBe(NO_IMAGE_ID);

    const one = await get(`/cakes/${NO_IMAGE_ID}`);
    expect(one.status).toBe(200);
    expect(cakeResponseSchema.parse(one.body).cake).toMatchObject({ id: NO_IMAGE_ID, imageUrl: null });
  });

  it("hides an inactive cake from the list and answers 404 for it by id", async () => {
    await prisma.cake.create({
      data: {
        id: INACTIVE_ID,
        name: "עוגה לא פעילה",
        description: "בדיקה",
        sizeLabel: 'קוטר 10 ס"מ',
        priceAgorot: 10000,
        isActive: false,
      },
    });

    const list = cakeListResponseSchema.parse((await get("/cakes")).body);
    expect(list.cakes.map((c) => c.id)).not.toContain(INACTIVE_ID);

    expect(await get(`/cakes/${INACTIVE_ID}`)).toEqual({ status: 404, body: { error: "not_found" } });
  });

  it("serves an active cake by id", async () => {
    const { cakes } = cakeListResponseSchema.parse((await get("/cakes")).body);
    const first = cakes[0];
    if (!first) throw new Error("seed has no cakes");
    const one = await get(`/cakes/${first.id}`);
    expect(one.status).toBe(200);
    expect(cakeResponseSchema.parse(one.body).cake).toEqual(first);
  });

  it("answers 404 for an unknown or malformed id", async () => {
    const notFound = { status: 404, body: { error: "not_found" } };
    expect(await get("/cakes/00000000-0000-4000-8000-0000000000ff")).toEqual(notFound);
    expect(await get("/cakes/chocolate")).toEqual(notFound);
  });
});
