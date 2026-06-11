import { PrismaClient } from '@prisma/client';

export async function seedWarehouses(prisma: PrismaClient) {
  console.log('Seeding warehouses...');

  const warehouses = [
    {
      code: 'WH-LAG-001',
      name: 'Main Warehouse',
      address: '12 Admiralty Way',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
      postalCode: '101233',
      managerId: '5174ee98-c50f-43cb-8d87-a3fabed4dbb6',
    },
    {
      code: 'WH-ABJ-001',
      name: 'Abuja Distribution Center',
      address: '45 Aminu Kano Crescent',
      city: 'Abuja',
      state: 'FCT',
      country: 'Nigeria',
      postalCode: '900001',
      managerId: '5174ee98-c50f-43cb-8d87-a3fabed4dbb6',
    },
    {
      code: 'WH-PH-001',
      name: 'Port Harcourt Warehouse',
      address: '18 Aba Road',
      city: 'Port Harcourt',
      state: 'Rivers',
      country: 'Nigeria',
      postalCode: '500101',
      managerId: '5174ee98-c50f-43cb-8d87-a3fabed4dbb6',
    },
  ];

  for (const warehouse of warehouses) {
    await prisma.warehouse.upsert({
      where: {
        code: warehouse.code,
      },
      update: {},
      create: warehouse,
    });
  }

  console.log('Warehouses seeded successfully');
}
