export type StockTransactionType =
  | 'ISSUE'
  | 'RECEIPT'
  | 'TRANSFER'
  | 'ADJUSTMENT';

export interface StockTransaction {
  id: string;
  transactionType: StockTransactionType;
  referenceNumber: string;
  createdAt: string;
  performedBy: string;
  sourceWarehouseId: string | null;
  sourceWarehouse: {
    id: string;
    name: string;
  } | null;
  destinationWarehouse: {
    id: string;
    name: string;
  } | null;
  stockTransactionItems: {
    product: {
      id: string;
      name: string;
    };
    quantity: number;
  }[];
}

export interface TransactionFilters {
  page: number;
  limit: number;
  transactionType?: string;
  warehouseId?: string;
  referenceNumber?: string;
}
