import { z } from 'zod';

export const stockTransactionItemSchema = z.object({
  stockTransactionId: z.string().uuid('Invalid transaction ID'),
  productId: z.string().uuid('Invalid product ID'),
  quantity: z
    .number('Quantity must be a number')
    .int('Quantity must be a whole number')
    .positive('Quantity must be greater than 0'),
  unitCost: z
    .number('Unit cost must be a number')
    .nonnegative('Unit cost cannot be negative')
    .optional(),
  totalCost: z
    .number('Total cost must be a number')
    .nonnegative('Total cost cannot be negative')
    .optional(),
});

export type StockTransactionItemFormData = z.infer<
  typeof stockTransactionItemSchema
>;
