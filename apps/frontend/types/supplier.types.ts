export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  paymentTerms: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    purchaseOrders: number;
  };
}

export interface SupplierPerformance extends Supplier {
  performance: {
    totalOrders: number;
    receivedOrders: number;
    openOrders: number;
    unitsOrdered: number;
    unitsReceived: number;
    unitsBackordered: number;
    fulfillmentRate: number;
  };
}

export interface SupplierInput {
  code: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  paymentTerms?: string;
}

export interface SuppliersResponse {
  data: Supplier[];
  total: number;
  page: number;
  limit: number;
}
