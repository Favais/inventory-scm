import { User } from './auth.types';
import { Inventory } from './inventory.types';

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string | null;
  managerId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  inventory: Inventory[];
  manager: User;
}
