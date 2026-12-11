import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PurchaseOrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { SearchSuppliersDto } from './dto/search-suppliers.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSupplierDto) {
    try {
      return await this.prisma.supplier.create({
        data: {
          ...dto,
          code: dto.code.trim().toUpperCase(),
          name: dto.name.trim(),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A supplier with this code already exists');
      }
      throw error;
    }
  }

  async findAll(query: SearchSuppliersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();
    const where: Prisma.SupplierWhereInput = {};

    if (query.status) {
      where.isActive = query.status === 'active';
    }
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { contactPerson: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        include: { _count: { select: { purchaseOrders: true } } },
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.supplier.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    const [ordersByStatus, itemTotals] = await Promise.all([
      this.prisma.purchaseOrder.groupBy({
        by: ['status'],
        where: { supplierId: id },
        _count: { _all: true },
      }),
      this.prisma.purchaseOrderItem.aggregate({
        where: { purchaseOrder: { supplierId: id } },
        _sum: {
          quantityOrdered: true,
          quantityReceived: true,
          quantityBackordered: true,
        },
      }),
    ]);

    const countFor = (status: PurchaseOrderStatus) =>
      ordersByStatus.find((group) => group.status === status)?._count._all ?? 0;
    const totalOrders = ordersByStatus.reduce(
      (total, group) => total + group._count._all,
      0,
    );
    const unitsOrdered = itemTotals._sum.quantityOrdered ?? 0;
    const unitsReceived = itemTotals._sum.quantityReceived ?? 0;
    const unitsBackordered = itemTotals._sum.quantityBackordered ?? 0;

    return {
      ...supplier,
      performance: {
        totalOrders,
        receivedOrders: countFor(PurchaseOrderStatus.RECEIVED),
        openOrders:
          countFor(PurchaseOrderStatus.DRAFT) +
          countFor(PurchaseOrderStatus.PENDING) +
          countFor(PurchaseOrderStatus.APPROVED),
        unitsOrdered,
        unitsReceived,
        unitsBackordered,
        fulfillmentRate:
          unitsOrdered === 0 ? 0 : (unitsReceived / unitsOrdered) * 100,
      },
    };
  }

  async update(id: string, dto: UpdateSupplierDto) {
    await this.ensureExists(id);

    try {
      return await this.prisma.supplier.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.code !== undefined && {
            code: dto.code.trim().toUpperCase(),
          }),
          ...(dto.name !== undefined && { name: dto.name.trim() }),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A supplier with this code already exists');
      }
      throw error;
    }
  }

  async deactivate(id: string) {
    await this.ensureExists(id);
    return this.prisma.supplier.update({
      where: { id },
      data: { isActive: false },
    });
  }

  private async ensureExists(id: string) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }
  }
}
