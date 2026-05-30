import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateInventoryDto {
  @IsUUID()
  productId!: string;

  @IsUUID()
  warehouseId!: string;

  @IsInt()
  @Min(0)
  quantityOnHand!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  quantityReserved?: number;

  @IsOptional()
  @IsDateString()
  lastCounted?: string;

  @IsOptional()
  @IsString()
  binLocation?: string;
}
