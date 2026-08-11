-- CreateTable
CREATE TABLE "stock_transaction_items" (
    "id" TEXT NOT NULL,
    "stock_transaction_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitCost" DECIMAL(10,2),
    "totalCost" DECIMAL(12,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_transaction_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "stock_transaction_items_stock_transaction_id_idx" ON "stock_transaction_items"("stock_transaction_id");

-- CreateIndex
CREATE INDEX "stock_transaction_items_product_id_idx" ON "stock_transaction_items"("product_id");

-- AddForeignKey
ALTER TABLE "stock_transaction_items" ADD CONSTRAINT "stock_transaction_items_stock_transaction_id_fkey" FOREIGN KEY ("stock_transaction_id") REFERENCES "stock_transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_transaction_items" ADD CONSTRAINT "stock_transaction_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
