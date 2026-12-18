-- A cake may have no size (it is then shown with none), and may have one extra line for its own page.
-- Both statements are safe to run again, so a database that already has them is left as it is.

-- AlterTable
ALTER TABLE "cakes" ALTER COLUMN "size_label" DROP NOT NULL;

-- AlterTable
ALTER TABLE "cakes" ADD COLUMN IF NOT EXISTS "extras_note" TEXT;
