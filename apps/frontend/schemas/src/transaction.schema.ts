import { z } from 'zod';
import { productSchema } from './product.schema';

const transactionTypeEnum = z.enum([
  'ISSUE',
  'RECEIPT',
  'TRANSFER',
  'ADJUSTMENT',
]);

const transactionItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  product: productSchema,
  quantity: z.number().int().positive('Quantity must be greater than 0'),
  unitCost: z.number().nonnegative().optional(),
});

export const createStockTransactionSchema = z.object({
  transactionType: transactionTypeEnum,

  notes: z
    .string()
    .trim()
    .max(1000, 'Notes cannot exceed 1000 characters')
    .optional()
    .or(z.literal('')),

  sourceWarehouseId: z
    .string()
    .uuid('Invalid source warehouse ID')
    .optional()
    .nullable(),

  destinationWarehouseId: z
    .string()
    .uuid('Invalid destination warehouse ID')
    .optional()
    .nullable(),

  items: z.array(transactionItemSchema).min(1, 'At least one item is required'),
});

export type CreateStockTransactionFormData = z.infer<
  typeof createStockTransactionSchema
>;

export type TransactionItem = z.infer<typeof transactionItemSchema>;

export type CreateStockTransactionPayload = Omit<
  CreateStockTransactionFormData,
  'items'
> & {
  items: {
    productId: string;
    quantity: number;
    unitCost?: number;
  }[];
};
