import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateWarehouseDto,
  WarehouseQueryDto,
} from './dto/create-warehouse.dto.js';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto.js';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  async create(createWarehouseDto: CreateWarehouseDto) {
    const existing = await this.prisma.warehouse.findUnique({
      where: { code: createWarehouseDto.code.toUpperCase() },
    });

    if (existing) {
      throw new ConflictException(
        `Warehouse with code ${createWarehouseDto.code} already exists`,
      );
    }

    const manager = await this.prisma.user.findUnique({
      where: { id: createWarehouseDto.managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.isActive) {
      throw new BadRequestException('Assigned manager account is not active');
    }

    const warehouse = await this.prisma.warehouse.create({
      data: {
        ...createWarehouseDto,
        code: createWarehouseDto.code.toUpperCase(),
      },
    });

    return warehouse;
  }

  async findAll(query: WarehouseQueryDto) {
    const where: Prisma.WarehouseWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
        { city: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.city) {
      where.city = { contains: query.city, mode: 'insensitive' };
    }

    if (query.country) {
      where.country = { contains: query.country, mode: 'insensitive' };
    }

    const warehouses = await this.prisma.warehouse.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return warehouses;
  }

  async findOne(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
      include: {
        inventory: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                unitOfMeasure: true,
                unitPrice: true,
                reorderPoint: true,
              },
            },
          },
        },
        _count: {
          select: {
            inventory: true,
            outgoingTransactions: true,
            incomingTransactions: true,
            purchaseOrders: true,
          },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse;
  }

  async update(id: string, updateWarehouseDto: UpdateWarehouseDto) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return await this.prisma.warehouse.update({
      where: { id },
      data: updateWarehouseDto,
    });
  }

  async remove(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return await this.prisma.warehouse.delete({
      where: { id },
    });
  }
}
