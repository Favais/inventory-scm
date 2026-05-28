import { User } from './auth.types';

type Category = {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  unitOfMeasure: string;
  reorderPoint: number;
  reorderQuantity: number;
  unitPrice: string;
  barcode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdById: string;
  updatedById: string | null;
  category: Category;
  createdBy: User;
  updatedBy: User | null;
};
