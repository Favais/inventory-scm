import { PrismaClient, InventoryStatus } from '@prisma/client';

const WAREHOUSE_ID = 'bb909e05-ab30-44e8-8d54-d7c9f8248e57'; // Replace with your actual warehouse ID

const USER_ID = '5174ee98-c50f-43cb-8d87-a3fabed4dbb6'; // Replace with your actual user ID for createdBy and updatedBy

const inventoryData = [
  {
    productId: '02ac1dcd-2938-4ad3-86a8-c8ba96072235',
    categoryId: '0c8c1ebc-2fc1-4082-bb4a-90ef30bcbdbd',
    quantityOnHand: 15,
    quantityReserved: 2,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'A-01',
  },
  {
    productId: '0516c758-486b-4a50-927e-97147f38456b',
    categoryId: 'ba73b52c-7a23-4447-8ffd-b713d4d5e683',
    quantityOnHand: 8,
    quantityReserved: 1,
    status: InventoryStatus.LOW_STOCK,
    binLocation: 'A-02',
  },
  {
    productId: '57b540f8-83a3-4c57-b66d-ff81778eb3a6',
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    quantityOnHand: 0,
    quantityReserved: 0,
    status: InventoryStatus.OUT_OF_STOCK,
    binLocation: 'A-03',
  },
  {
    productId: '5fd5bf50-92bb-4d4a-91a0-24bcb8bef390',
    categoryId: '3373e4a1-033c-47f3-b379-5e5f7fe88704',
    quantityOnHand: 25,
    quantityReserved: 3,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'B-01',
  },
  {
    productId: '70875812-d3f4-41cd-bf1a-913e3c3fd0c6',
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    quantityOnHand: 40,
    quantityReserved: 5,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'B-02',
  },
  {
    productId: '765e0f66-b383-4700-bbb7-cf2946811751',
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    quantityOnHand: 7,
    quantityReserved: 1,
    status: InventoryStatus.LOW_STOCK,
    binLocation: 'B-03',
  },
  {
    productId: '77ec9ca0-ef6e-4b22-b683-5d80d7e08a38',
    categoryId: 'ba73b52c-7a23-4447-8ffd-b713d4d5e683',
    quantityOnHand: 20,
    quantityReserved: 4,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'C-01',
  },
  {
    productId: '7c35c094-5428-458d-86f8-313939d99ae5',
    categoryId: 'ba73b52c-7a23-4447-8ffd-b713d4d5e683',
    quantityOnHand: 50,
    quantityReserved: 10,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'C-02',
  },
  {
    productId: '95bffeb9-628b-4299-bc7b-af3763ecd536',
    categoryId: '62027733-7f9a-48b7-9482-d006d01d231f',
    quantityOnHand: 5,
    quantityReserved: 0,
    status: InventoryStatus.LOW_STOCK,
    binLocation: 'C-03',
  },
  {
    productId: '9a51f602-3fcb-4b44-9e72-dffe7591e969',
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    quantityOnHand: 12,
    quantityReserved: 2,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'D-01',
  },
  {
    productId: 'a2d9fad8-126f-4d8c-a2ad-f25e6a75e866',
    categoryId: '62027733-7f9a-48b7-9482-d006d01d231f',
    quantityOnHand: 3,
    quantityReserved: 0,
    status: InventoryStatus.LOW_STOCK,
    binLocation: 'D-02',
  },
  {
    productId: 'cd29a7c8-073e-4ed2-981a-53a4f05a540d',
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    quantityOnHand: 18,
    quantityReserved: 2,
    status: InventoryStatus.IN_STOCK,
    binLocation: 'D-03',
  },
];

export async function seedInventory(prisma: PrismaClient) {
  for (const inventory of inventoryData) {
    await prisma.inventory.upsert({
      where: {
        productId_warehouseId: {
          productId: inventory.productId,
          warehouseId: WAREHOUSE_ID,
        },
      },
      update: {
        ...inventory,
        lastCounted: new Date(),
        updatedById: USER_ID,
      },
      create: {
        ...inventory,
        warehouseId: WAREHOUSE_ID,
        lastCounted: new Date(),
        updatedById: USER_ID,
      },
    });
  }

  console.log('Inventory seeded');
}
