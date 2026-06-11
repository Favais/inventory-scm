import { Product } from './product.types';

export enum InventoryStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  BACKORDERED = 'BACKORDERED',
}

export interface Inventory {
  id: string;
  productId: string;
  warehouseId: string;
  quantityOnHand: number;
  quantityReserved: number;
  status: InventoryStatus;
  lastCounted: string;
  binLocation: string;
  createdAt: string;
  updatedAt: string;
  updatedById: string;
  product: Product;
}
