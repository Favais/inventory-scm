import { PrismaService } from './prisma.service.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { seedInventory } from './seed/seedInventory.js';
import { seedSuppliers } from './seed/seedSuppliers.js';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  console.log('Seeding database...');

  await seedSuppliers(prisma);
  await seedInventory(prisma);

  await prisma.$disconnect();
  await app.close();
}

void main().catch((error: unknown) => {
  console.error('Database seeding failed', error);
  process.exitCode = 1;
});
