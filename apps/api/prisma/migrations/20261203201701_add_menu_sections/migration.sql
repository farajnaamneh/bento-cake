-- AlterTable
ALTER TABLE "cakes" ADD COLUMN     "section_id" UUID;

-- CreateTable
CREATE TABLE "menu_sections" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "menu_sections_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "cakes" ADD CONSTRAINT "cakes_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "menu_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;
