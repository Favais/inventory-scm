/*
  Warnings:

  - Added the required column `status` to the `inventory` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "InventoryStatus" AS ENUM ('IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'BACKORDERED');

-- AlterTable
ALTER TABLE "inventory" ADD COLUMN     "status" "InventoryStatus" NOT NULL;
