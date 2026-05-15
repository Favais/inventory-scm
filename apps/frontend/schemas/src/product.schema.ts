import { z } from 'zod';

export const unitOfMeasureEnum = z.enum([
  'pieces',
  'kg',
  'grams',
  'liters',
  'milliliters',
  'meters',
  'centimeters',
  'boxes',
  'packs',
  'dozen',
]);

export const productSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),

  sku: z
    .string()
    .min(2, 'SKU is required')
    .regex(/^[A-Z0-9-]+$/, 'SKU must be uppercase letters, numbers, hyphens')
    .optional()
    .or(z.literal('')),

  barcode: z
    .string()
    .regex(/^[0-9]{8,13}$/, 'Barcode must be 8–13 digits')
    .optional(),

  description: z.string().optional(),

  categoryId: z.uuid('Invalid category ID').optional(),

  unitOfMeasure: unitOfMeasureEnum,

  unitPrice: z.coerce
    .number({ message: 'Price must be a number' })
    .min(0, 'Price cannot be negative'),

  reorderPoint: z.coerce
    .number({ message: 'Reorder point must be a number' })
    .min(0),

  reorderQuantity: z.coerce
    .number({ message: 'Reorder quantity must be a number' })
    .min(0),

  isActive: z.boolean(),

  imageUrl: z.string().optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
