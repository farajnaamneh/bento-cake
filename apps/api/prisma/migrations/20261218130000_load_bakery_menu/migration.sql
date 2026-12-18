-- Loads the bakery's 9 products and takes the 5 demo cakes off the menu.
-- This is a data migration: the seed only creates rows that are missing, so it cannot change a live menu.
-- The same rows are in apps/api/src/seed/demo-seed.ts (DEMO_CAKES); a test checks that they match.
--
-- Safe to run again: rows are inserted only when their id is missing, and the demo cakes are only switched off.
-- Rows the owner already changed in Prisma Studio are left as they are.
-- Old orders keep pointing at the retired demo cakes, so the admin screen still shows them by name.

-- Guard: the products need 20261218120000_cake_optional_size_and_extras (empty size, extras line).
-- Without it, stop here before changing anything, so the old site never sees a cake with no size.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'cakes' AND column_name = 'extras_note'
  ) OR EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'cakes' AND column_name = 'size_label' AND is_nullable = 'NO'
  ) THEN
    RAISE EXCEPTION 'load_bakery_menu needs migration 20261218120000_cake_optional_size_and_extras first';
  END IF;
END
$$;

-- Menu sections (D-49). Same ids as the seed; a section that exists keeps its name, order and state.
INSERT INTO "menu_sections" ("id", "name", "is_active", "sort_order", "updated_at") VALUES
  ('00000000-0000-4000-8000-0000000000d1', 'ימי הולדת', true, 1, CURRENT_TIMESTAMP),
  ('00000000-0000-4000-8000-0000000000d2', 'לילדים', true, 2, CURRENT_TIMESTAMP),
  ('00000000-0000-4000-8000-0000000000d3', 'אהבה וזוגיות', true, 3, CURRENT_TIMESTAMP),
  ('00000000-0000-4000-8000-0000000000d4', 'חגים ואירועים', true, 4, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- The 9 products. Prices in agorot. Allergens are not known yet, so the site shows "ask us".
-- section_id is looked up, so a section deleted in Prisma Studio leaves the cake with no section instead of failing.
INSERT INTO "cakes" ("id", "name", "description", "size_label", "price_agorot", "image_url", "allergens", "extras_note", "is_active", "sort_order", "section_id", "updated_at")
SELECT v.id::uuid, v.name, v.description, v.size_label, v.price_agorot, v.image_url, NULL, v.extras_note, true, v.sort_order,
       (SELECT s."id" FROM "menu_sections" s WHERE s."id" = v.section_id::uuid), CURRENT_TIMESTAMP
FROM (VALUES
  ('00000000-0000-4000-8000-000000000101', 'עוגת יום הולדת', 'עוגה בציפוי קרם לבן עם לבבות ורודים וסרט ורוד.', 'קוטר 22 ס"מ', 35000, '/images/products/birthday-22cm.webp', 'תוספות אחרות בתוספת תשלום', 1, '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-000000000102', 'עוגת יום הולדת', 'עוגה בציפוי קרם לבן, מעוטרת בוורדים מקרם.', 'קוטר 20 ס"מ', 30000, '/images/products/birthday-20cm.webp', NULL, 2, '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-000000000103', 'עוגת גבינה אפויה', 'עוגת גבינה אפויה עם זר קרם ופירות יער מעל.', NULL, 25000, '/images/products/baked-cheesecake.webp', NULL, 3, '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-000000000104', 'טירמיסו', 'טירמיסו במגש, באבקת קקאו.', NULL, 15000, '/images/products/tiramisu.webp', NULL, 4, '00000000-0000-4000-8000-0000000000d3'),
  ('00000000-0000-4000-8000-000000000105', 'רד וולווט', 'רד וולווט במגש, עם פירורי עוגה אדומים מעל.', NULL, 15000, '/images/products/red-velvet.webp', NULL, 5, '00000000-0000-4000-8000-0000000000d3'),
  ('00000000-0000-4000-8000-000000000106', 'מגש פטיפורים', 'מגש פטיפורים במגוון סוגים.', '30 יחידות', 21000, '/images/products/petit-four-tray.webp', NULL, 6, '00000000-0000-4000-8000-0000000000d4'),
  ('00000000-0000-4000-8000-000000000107', 'בסבוסה', 'בסבוסה אפויה במגש.', NULL, 10000, '/images/products/basbousa.webp', NULL, 7, '00000000-0000-4000-8000-0000000000d4'),
  ('00000000-0000-4000-8000-000000000108', 'עוגת סן סבסטיאן', 'עוגת גבינה בסגנון סן סבסטיאן, עם תותים ואוכמניות מעל.', NULL, 20000, '/images/products/san-sebastian.webp', NULL, 8, '00000000-0000-4000-8000-0000000000d4'),
  ('00000000-0000-4000-8000-000000000109', 'פס עוגת גבינה אפויה עם תחתית בתי בר', 'פס עוגת גבינה עם תותים ואוכמניות.', NULL, 7000, '/images/products/cheesecake-bar.webp', NULL, 9, '00000000-0000-4000-8000-0000000000d4')
) AS v(id, name, description, size_label, price_agorot, image_url, extras_note, sort_order, section_id)
ON CONFLICT ("id") DO NOTHING;

-- Take the 5 demo cakes off the menu. They are not deleted: past orders point at them.
UPDATE "cakes" SET "is_active" = false, "updated_at" = CURRENT_TIMESTAMP
WHERE "id" IN (
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000003',
  '00000000-0000-4000-8000-000000000004',
  '00000000-0000-4000-8000-000000000005'
) AND "is_active" = true;
