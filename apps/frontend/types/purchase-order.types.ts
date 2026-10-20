export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'APPROVED'
  | 'RECEIVED'
  | 'CANCELLED';

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  quantityOrdered: number;
  quantityReceived: number;
  quantityBackordered: number;
  unitPrice: number | string;
  totalPrice: number | string;
  product: {
    id: string;
    sku: string;
    name: string;
    unitOfMeasure: string;
  };
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDelivery: string | null;
  totalAmount: number | string;
  notes: string | null;
  approvalComment: string | null;
  supplier: { id: string; name: string; code: string };
  warehouse: { id: string; name: string };
  creator: { id: string; firstName: string; lastName: string };
  approver: { id: string; firstName: string; lastName: string } | null;
  items: PurchaseOrderItem[];
}

export interface PurchaseOrdersResponse {
  data: PurchaseOrder[];
  total: number;
  page: number;
  limit: number;
}

export interface PurchaseOrderInput {
  supplierId: string;
  warehouseId: string;
  expectedDelivery?: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
}

export interface ReceivePurchaseOrderInput {
  id: string;
  items: { itemId: string; quantity: number }[];
}
