import {
  Package,
  DollarSign,
  AlertTriangle,
  ShoppingCart,
  Warehouse,
  Users,
} from 'lucide-react';

export const mockStatCards = [
  {
    title: 'Total Products',
    value: '1,247',
    icon: Package,
    trend: { value: 8, isPositive: true },
    color: 'blue',
    onClick: () => console.log('Total Products clicked'),
  },
  {
    title: 'Stock Value',
    value: '₦458,920',
    icon: DollarSign,
    trend: { value: 12, isPositive: true },
    color: 'green',
    onClick: () => console.log('Stock Value clicked'),
  },
  {
    title: 'Low Stock Items',
    value: '23',
    icon: AlertTriangle,
    trend: { value: 5, isPositive: false },
    color: 'red',
    onClick: () => console.log('Low Stock clicked'),
  },
  {
    title: 'Pending Orders',
    value: '8',
    icon: ShoppingCart,
    trend: { value: 3, isPositive: false },
    color: 'yellow',
    onClick: () => console.log('Pending Orders clicked'),
  },
];
