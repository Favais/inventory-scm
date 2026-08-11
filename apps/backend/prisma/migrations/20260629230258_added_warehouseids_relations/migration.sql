/*
  Warnings:

  - The values [TRANSFER_OUT,TRANSFER_IN] on the enum `TransactionType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `warehouse_id` on the `stock_transactions` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "TransactionType_new" AS ENUM ('RECEIPT', 'ISSUE', 'ADJUSTMENT', 'TRANSFER');
ALTER TABLE "stock_transactions" ALTER COLUMN "transaction_type" TYPE "TransactionType_new" USING ("transaction_type"::text::"TransactionType_new");
ALTER TYPE "TransactionType" RENAME TO "TransactionType_old";
ALTER TYPE "TransactionType_new" RENAME TO "TransactionType";
DROP TYPE "public"."TransactionType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "stock_transactions" DROP CONSTRAINT "stock_transactions_warehouse_id_fkey";

-- DropIndex
DROP INDEX "stock_transactions_warehouse_id_idx";

-- AlterTable
ALTER TABLE "stock_transactions" DROP COLUMN "warehouse_id",
ADD COLUMN     "destination_warehouse_id" TEXT,
ADD COLUMN     "source_warehouse_id" TEXT;

-- CreateIndex
CREATE INDEX "stock_transactions_source_warehouse_id_idx" ON "stock_transactions"("source_warehouse_id");

-- CreateIndex
CREATE INDEX "stock_transactions_destination_warehouse_id_idx" ON "stock_transactions"("destination_warehouse_id");

-- AddForeignKey
ALTER TABLE "stock_transactions" ADD CONSTRAINT "stock_transactions_source_warehouse_id_fkey" FOREIGN KEY ("source_warehouse_id") REFERENCES "warehouses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_transactions" ADD CONSTRAINT "stock_transactions_destination_warehouse_id_fkey" FOREIGN KEY ("destination_warehouse_id") REFERENCES "warehouses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
