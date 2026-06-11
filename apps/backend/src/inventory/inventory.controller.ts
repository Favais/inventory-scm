import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { InventoryService } from './inventory.service.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { UpdateInventoryDto } from './dto/update-inventory.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { SearchInventoryDto } from './dto/search-inventory.dto.js';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async create(
    @Body() createInventoryDto: CreateInventoryDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.inventoryService.create(createInventoryDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  async findAll(@Query() searchDto: SearchInventoryDto) {
    return this.inventoryService.findAll(searchDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async update(
    @Param('id') id: string,
    @Body() updateInventoryDto: UpdateInventoryDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.inventoryService.update(id, updateInventoryDto, user.id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async remove(@Param('id') id: string) {
    return this.inventoryService.remove(id);
  }
  @Get('stats/summary')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  async getInventoryStats() {
    return this.inventoryService.getInventoryStats();
  }
}
