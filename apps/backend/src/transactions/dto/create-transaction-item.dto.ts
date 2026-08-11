import { IsUUID, IsInt, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateStockTransactionItemDto {
  @IsUUID()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitCost?: number;
}
