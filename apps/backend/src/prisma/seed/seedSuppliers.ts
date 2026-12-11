import { PrismaService } from '../prisma.service.js';

const suppliers = [
  {
    code: 'SUP-LAG-001',
    name: 'Lagos Book & Office Supplies',
    contactPerson: 'Amina Okafor',
    email: 'orders@lagosbooks.example',
    phone: '+234 1 555 0101',
    address: '12 Broad Street, Lagos Island, Lagos',
    paymentTerms: 'Net 30',
  },
  {
    code: 'SUP-ABJ-001',
    name: 'Capital Learning Resources',
    contactPerson: 'Emeka Bello',
    email: 'sales@capitallearning.example',
    phone: '+234 9 555 0102',
    address: '18 Aminu Kano Crescent, Wuse II, Abuja',
    paymentTerms: 'Net 30',
  },
  {
    code: 'SUP-PH-001',
    name: 'Riverside Distribution Company',
    contactPerson: 'Chinwe Nwosu',
    email: 'supply@riversidedistribution.example',
    phone: '+234 84 555 0103',
    address: '24 Aba Road, Port Harcourt, Rivers',
    paymentTerms: 'Net 45',
  },
  {
    code: 'SUP-PRINT-001',
    name: 'Metro Print and Publishing',
    contactPerson: 'Tunde Adeyemi',
    email: 'procurement@metroprint.example',
    phone: '+234 1 555 0104',
    address: '7 Industrial Avenue, Ikeja, Lagos',
    paymentTerms: 'Net 30',
  },
  {
    code: 'SUP-STA-001',
    name: 'National Stationery Partners',
    contactPerson: 'Ngozi Eze',
    email: 'hello@nationalstationery.example',
    phone: '+234 1 555 0105',
    address: '31 Obafemi Awolowo Way, Ikeja, Lagos',
    paymentTerms: 'Due on receipt',
  },
];

export async function seedSuppliers(prisma: PrismaService) {
  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { code: supplier.code },
      update: {},
      create: supplier,
    });
  }

  console.log(`${suppliers.length} suppliers seeded`);
}
