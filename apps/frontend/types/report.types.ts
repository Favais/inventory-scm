interface FilterOption {
  id: string;
  name: string;
}

export interface ReportProps {
  searchParams: { get: (name: string) => string | null };
  warehouses?: FilterOption[];
  categories?: FilterOption[];
  updateParam: (name: string, value: string) => void;
}

export interface ReportRow {
  id: string;
  sku?: string;
  productName?: string;
  category?: string;
  warehouse?: string;
  quantityOnHand?: number;
  unitPrice?: number;
  value?: number;
  status?: string;
  reorderPoint?: number;
  createdAt?: string;
  transactionType?: string;
  referenceNumber?: string;
  sourceWarehouse?: string;
  destinationWarehouse?: string;
  quantity?: number;
}
