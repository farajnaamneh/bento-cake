// The data migration load_bakery_menu against the real test database (bento_test).
// Every case runs inside a transaction that is rolled back, so the other DB tests see the plain seed.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient, type PrismaClient } from "../db";
import { assertIsTestDatabase, testDatabaseUrl } from "../test/test-db";
import { DEMO_CAKES, DEMO_SECTIONS, RETIRED_DEMO_CAKE_IDS, seedDemoData } from "./demo-seed";

const url = testDatabaseUrl();
const MIGRATION = readFileSync(
  fileURLToPath(new URL("../../prisma/migrations/20261218130000_load_bakery_menu/migration.sql", import.meta.url)),
  "utf8",
);

type CakeRow = {
  id: string;
  name: string;
  description: string;
  size_label: string | null;
  price_agorot: number;
  image_url: string | null;
  allergens: string | null;
  extras_note: string | null;
  is_active: boolean;
  section_id: string | null;
};

describe.skipIf(!url)("migration load_bakery_menu (bento_test)", () => {
  let prisma: PrismaClient;
  let client: pg.Client;

  async function inRollback(run: () => Promise<void>): Promise<void> {
    await client.query("BEGIN");
    try {
      await run();
    } finally {
      await client.query("ROLLBACK");
    }
  }

  async function cakes(): Promise<CakeRow[]> {
    const res = await client.query<CakeRow>(
      `SELECT id, name, description, size_label, price_agorot, image_url, allergens, extras_note, is_active, section_id
       FROM cakes ORDER BY sort_order, id`,
    );
    return res.rows;
  }

  beforeAll(async () => {
    const testUrl = url ?? "";
    assertIsTestDatabase(testUrl);
    prisma = createPrismaClient(testUrl);
    await seedDemoData(prisma);
    client = new pg.Client({ connectionString: testUrl });
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
    await prisma.$disconnect();
  });

  it("loads exactly the rows the seed has, and nothing else", async () => {
    await inRollback(async () => {
      // Start from an empty menu, as on a fresh database.
      await client.query("DELETE FROM payments");
      await client.query("DELETE FROM notifications");
      await client.query("DELETE FROM orders");
      await client.query("DELETE FROM slot_holds");
      await client.query("DELETE FROM cakes");
      await client.query("DELETE FROM menu_sections");
      await client.query(MIGRATION);

      const rows = await cakes();
      expect(rows).toEqual(
        DEMO_CAKES.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          size_label: c.sizeLabel,
          price_agorot: c.priceAgorot,
          image_url: c.imageUrl,
          allergens: null,
          extras_note: c.extrasNote,
          is_active: true,
          section_id: c.sectionId,
        })),
      );
      const sections = await client.query<{ id: string; name: string }>("SELECT id, name FROM menu_sections ORDER BY sort_order");
      expect(sections.rows).toEqual(DEMO_SECTIONS.map((s) => ({ id: s.id, name: s.name })));
    });
  });

  it("takes the 5 demo cakes off the menu and keeps them for their past orders", async () => {
    await inRollback(async () => {
      for (const [index, id] of RETIRED_DEMO_CAKE_IDS.entries()) {
        await client.query(
          `INSERT INTO cakes (id, name, description, size_label, price_agorot, is_active, sort_order, updated_at)
           VALUES ($1, $2, 'demo', 'קוטר 10 ס"מ', 12000, true, $3, now())`,
          [id, `עוגת דמו ${index + 1}`, index + 1],
        );
      }
      await client.query(MIGRATION);

      const rows = await cakes();
      const retired = rows.filter((r) => (RETIRED_DEMO_CAKE_IDS as readonly string[]).includes(r.id));
      expect(retired).toHaveLength(5);
      expect(retired.every((r) => !r.is_active)).toBe(true);
      expect(rows.filter((r) => r.is_active).map((r) => r.id)).toEqual(DEMO_CAKES.map((c) => c.id));
    });
  });

  it("can run again, and keeps what the owner changed", async () => {
    await inRollback(async () => {
      const [first] = DEMO_CAKES;
      const [section] = DEMO_SECTIONS;
      await client.query("UPDATE cakes SET price_agorot = 36000 WHERE id = $1", [first.id]);
      await client.query("UPDATE menu_sections SET name = 'ימי הולדת לגדולים' WHERE id = $1", [section.id]);
      await client.query(MIGRATION);
      await client.query(MIGRATION);

      const rows = await cakes();
      expect(rows.filter((r) => r.is_active)).toHaveLength(9);
      expect(rows.find((r) => r.id === first.id)?.price_agorot).toBe(36000);
      const name = await client.query<{ name: string }>("SELECT name FROM menu_sections WHERE id = $1", [section.id]);
      expect(name.rows[0]?.name).toBe("ימי הולדת לגדולים");
    });
  });

  it("stops before changing anything when the size and extras migration has not run", async () => {
    await inRollback(async () => {
      await client.query("SAVEPOINT before_guard");
      await client.query("ALTER TABLE cakes DROP COLUMN extras_note");
      const before = (await client.query("SELECT count(*)::int AS n FROM cakes WHERE is_active")).rows[0];
      await expect(client.query(MIGRATION)).rejects.toThrow(/needs migration 20261218120000/);
      await client.query("ROLLBACK TO SAVEPOINT before_guard");
      const after = (await client.query("SELECT count(*)::int AS n FROM cakes WHERE is_active")).rows[0];
      expect(after).toEqual(before);
    });
  });
});
