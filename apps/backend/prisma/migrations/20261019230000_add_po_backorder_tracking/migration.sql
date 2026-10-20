ALTER TABLE "purchase_order_items"
ADD COLUMN "quantity_backordered" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "purchase_orders"
ADD COLUMN "approval_comment" TEXT;

UPDATE "purchase_order_items"
SET "quantity_backordered" = GREATEST("quantity_ordered" - "quantity_received", 0)
WHERE "quantity_received" > 0;
