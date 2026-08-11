/*
  Warnings:

  - You are about to drop the column `product_id` on the `stock_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `stock_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `unitCost` on the `stock_transactions` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "stock_transactions" DROP CONSTRAINT "stock_transactions_product_id_fkey";

-- DropIndex
DROP INDEX "stock_transactions_product_id_idx";

-- AlterTable
ALTER TABLE "stock_transactions" DROP COLUMN "product_id",
DROP COLUMN "quantity",
DROP COLUMN "unitCost";
