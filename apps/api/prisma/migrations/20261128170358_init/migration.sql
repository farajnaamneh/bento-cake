-- CreateEnum
CREATE TYPE "order_status" AS ENUM ('in_preparation', 'ready', 'collected', 'not_collected', 'cancelled_refunded');

-- CreateEnum
CREATE TYPE "order_source" AS ENUM ('app', 'whatsapp', 'phone');

-- CreateEnum
CREATE TYPE "hold_status" AS ENUM ('active', 'converted', 'expired', 'released');

-- CreateEnum
CREATE TYPE "payment_status" AS ENUM ('pending', 'succeeded', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "notification_type" AS ENUM ('order_confirmation', 'order_ready');

-- CreateEnum
CREATE TYPE "notification_status" AS ENUM ('scheduled', 'sent', 'failed');

-- CreateTable
CREATE TABLE "cakes" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "size_label" TEXT NOT NULL,
    "price_agorot" INTEGER NOT NULL,
    "image_url" TEXT,
    "allergens" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "cakes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business_settings" (
    "id" SMALLINT NOT NULL DEFAULT 1,
    "business_name" TEXT NOT NULL,
    "pickup_address" TEXT NOT NULL,
    "owner_phone" TEXT NOT NULL,
    "min_prep_hours" INTEGER NOT NULL,
    "cancellation_hours" INTEGER NOT NULL,
    "hold_minutes" INTEGER NOT NULL,
    "reminder_hours_before" INTEGER,
    "question_reminder_hours" INTEGER,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Jerusalem',
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "business_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weekly_hours" (
    "day_of_week" SMALLINT NOT NULL,
    "is_open" BOOLEAN NOT NULL,

    CONSTRAINT "weekly_hours_pkey" PRIMARY KEY ("day_of_week")
);

-- CreateTable
CREATE TABLE "pickup_times" (
    "id" UUID NOT NULL,
    "start_time" TIME(0) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "pickup_times_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "closed_dates" (
    "date" DATE NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "closed_dates_pkey" PRIMARY KEY ("date")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "phone" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login_at" TIMESTAMPTZ,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "slot_holds" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "cake_id" UUID NOT NULL,
    "pickup_date" DATE NOT NULL,
    "pickup_time_id" UUID NOT NULL,
    "cake_message" VARCHAR(25),
    "customer_note" TEXT,
    "price_agorot" INTEGER NOT NULL,
    "terms_accepted_at" TIMESTAMPTZ NOT NULL,
    "status" "hold_status" NOT NULL DEFAULT 'active',
    "expires_at" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "slot_holds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "order_number" SERIAL NOT NULL,
    "customer_id" UUID NOT NULL,
    "cake_id" UUID NOT NULL,
    "hold_id" UUID,
    "pickup_date" DATE NOT NULL,
    "pickup_time_id" UUID NOT NULL,
    "pickup_time" TIME(0) NOT NULL,
    "cake_message" VARCHAR(25),
    "customer_note" TEXT,
    "price_agorot" INTEGER NOT NULL,
    "source" "order_source" NOT NULL,
    "status" "order_status" NOT NULL DEFAULT 'in_preparation',
    "terms_accepted_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ready_at" TIMESTAMPTZ,
    "collected_at" TIMESTAMPTZ,
    "not_collected_at" TIMESTAMPTZ,
    "cancel_requested_at" TIMESTAMPTZ,
    "cancelled_at" TIMESTAMPTZ,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "hold_id" UUID NOT NULL,
    "order_id" UUID,
    "provider" TEXT NOT NULL,
    "provider_payment_id" TEXT NOT NULL,
    "amount_agorot" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'ILS',
    "status" "payment_status" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_events" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_event_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "received_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMPTZ,
    "error" TEXT,

    CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "type" "notification_type" NOT NULL,
    "phone" TEXT NOT NULL,
    "customer_id" UUID,
    "order_id" UUID,
    "body" TEXT NOT NULL,
    "status" "notification_status" NOT NULL DEFAULT 'scheduled',
    "scheduled_for" TIMESTAMPTZ NOT NULL,
    "sent_at" TIMESTAMPTZ,
    "provider_message_id" TEXT,
    "error" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pickup_times_start_time_key" ON "pickup_times"("start_time");

-- CreateIndex
CREATE UNIQUE INDEX "customers_phone_key" ON "customers"("phone");

-- CreateIndex
CREATE INDEX "slot_holds_pickup_date_pickup_time_id_idx" ON "slot_holds"("pickup_date", "pickup_time_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_number_key" ON "orders"("order_number");

-- CreateIndex
CREATE UNIQUE INDEX "orders_hold_id_key" ON "orders"("hold_id");

-- CreateIndex
CREATE INDEX "orders_pickup_date_pickup_time_id_idx" ON "orders"("pickup_date", "pickup_time_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_order_id_key" ON "payments"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_provider_payment_id_key" ON "payments"("provider_payment_id");

-- CreateIndex
CREATE UNIQUE INDEX "webhook_events_provider_event_id_key" ON "webhook_events"("provider_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_order_id_type_key" ON "notifications"("order_id", "type");

-- AddForeignKey
ALTER TABLE "slot_holds" ADD CONSTRAINT "slot_holds_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "slot_holds" ADD CONSTRAINT "slot_holds_cake_id_fkey" FOREIGN KEY ("cake_id") REFERENCES "cakes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "slot_holds" ADD CONSTRAINT "slot_holds_pickup_time_id_fkey" FOREIGN KEY ("pickup_time_id") REFERENCES "pickup_times"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_cake_id_fkey" FOREIGN KEY ("cake_id") REFERENCES "cakes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_hold_id_fkey" FOREIGN KEY ("hold_id") REFERENCES "slot_holds"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_pickup_time_id_fkey" FOREIGN KEY ("pickup_time_id") REFERENCES "pickup_times"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_hold_id_fkey" FOREIGN KEY ("hold_id") REFERENCES "slot_holds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Hand-written additions (before the first run).
-- business_settings is a single row: id is always 1.
ALTER TABLE "business_settings" ADD CONSTRAINT "business_settings_single_row" CHECK ("id" = 1);

-- weekly_hours: 0 = Sunday ... 6 = Saturday.
ALTER TABLE "weekly_hours" ADD CONSTRAINT "weekly_hours_day_of_week_range" CHECK ("day_of_week" BETWEEN 0 AND 6);

-- Money and capacity are never negative.
ALTER TABLE "cakes" ADD CONSTRAINT "cakes_price_agorot_non_negative" CHECK ("price_agorot" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_price_agorot_non_negative" CHECK ("price_agorot" >= 0);
ALTER TABLE "slot_holds" ADD CONSTRAINT "slot_holds_price_agorot_non_negative" CHECK ("price_agorot" >= 0);
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_agorot_non_negative" CHECK ("amount_agorot" >= 0);
ALTER TABLE "pickup_times" ADD CONSTRAINT "pickup_times_capacity_non_negative" CHECK ("capacity" >= 0);

-- Order numbers shown to customers start at 1040, like the prototype (#1043).
ALTER SEQUENCE "orders_order_number_seq" RESTART WITH 1040;
