import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ApprovePurchaseOrderDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
