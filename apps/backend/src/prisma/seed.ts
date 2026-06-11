import { PrismaService } from './prisma.service.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { seedUser } from './seed/users.seed.js';
import { seedCategory } from './seed/seedCategories.js';
import { seedInventory } from './seed/seedInventory.js';
import { seedWarehouses } from './seed/seedWarehouse.js';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  console.log('Seeding database...');

  // await seedUser(prisma);
  // await seedCategory(prisma);
  // await seedWarehouses(prisma);
  await seedInventory(prisma);

  await prisma.$disconnect();
  await app.close();
}

main();
