export type NotificationType =
  | 'LOW_STOCK'
  | 'OUT_OF_STOCK'
  | 'TRANSACTION'
  | 'TRANSFER'
  | 'PO_PENDING_APPROVAL'
  | 'PO_APPROVED'
  | 'PO_RECEIVED';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}
