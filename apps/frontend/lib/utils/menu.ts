import {
  ArrowLeftRight,
  Bell,
  Box,
  BringToFront,
  ChartArea,
  CirclePile,
  Container,
  LayoutDashboard,
  Settings,
  User2Icon,
} from 'lucide-react';

export const navItems = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    label: 'Inventory',
    icon: Box,
    href: '/dashboard/inventory',
    subItems: [
      {
        label: 'Products',
        href: '/dashboard/inventory/products',
      },
      {
        label: 'Categories',
        href: '/dashboard/inventory/categories',
      },
      {
        label: ' Stock Levels',
        href: '/dashboard/inventory/stock-levels',
      },
    ],
  },
  {
    label: 'Warehouse',
    icon: CirclePile,
    href: '/dashboard/warehouse',
    subItems: [
      {
        label: 'All Warehouses',
        href: '/dashboard/warehouse',
      },
      {
        label: 'Stock Transfers',
        href: '/warehouse/stock-transfers',
      },
    ],
  },
  {
    label: 'Transactions',
    icon: ArrowLeftRight,
    href: '/transactions',
  },
  {
    label: 'Orders Management',
    icon: BringToFront,
    href: '/orders',
  },
  {
    label: 'Suppliers',
    icon: Container,
    href: '/suppliers',
  },
  {
    label: 'Reports & Analytics',
    icon: ChartArea,
    href: '/reports-analytics',
  },
];

export const otherNavItems = [
  {
    label: 'Alerts',
    icon: Bell,
    href: '/alerts',
  },
  {
    label: 'User Management',
    icon: User2Icon,
    href: '/user-management',
  },
  {
    label: 'Settings',
    icon: Settings,
    href: '/settings',
  },
];
