import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { CreateStockTransactionItemDto } from './create-transaction-item.dto.js';
import { Type } from 'class-transformer';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
  @IsEnum(TransactionType)
  transactionType!: TransactionType;

  @IsUUID()
  @IsOptional()
  sourceWarehouseId?: string;

  @IsUUID()
  @IsOptional()
  destinationWarehouseId?: string;

  @IsString()
  @IsOptional()
  referenceNumber?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStockTransactionItemDto)
  items!: CreateStockTransactionItemDto[];
}
