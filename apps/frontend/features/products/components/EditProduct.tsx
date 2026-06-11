'use client';
import SpinLoader from '@/components/SpinLoader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
// import { useUpdateProduct } from '@/hooks/useUpdateProduct';
import { cn } from '@/lib/utils';
import { ProductFormValues, productSchema, unitOfMeasureEnum } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useUpdateProduct } from '@/features/products/hooks/useUpdateProduct';
import { useCategories } from '@/features/categories/hooks/useCategories';

export type Product = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  categoryId: string;
  unitOfMeasure: (typeof unitOfMeasureEnum.options)[number];
  unitPrice: number;
  reorderPoint: number;
  reorderQuantity: number;
  isActive: boolean;
};

type EditProductProps = {
  product: Product;
};

const EditProduct = ({ product }: EditProductProps) => {
  const [open, setOpen] = useState(false);

  const { mutateAsync, isPending } = useUpdateProduct(product.id);
  const { data: categories } = useCategories();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product.name,
      sku: product.sku,
      barcode: product.barcode,
      description: product.description,
      categoryId: product.categoryId,
      unitOfMeasure: product.unitOfMeasure,
      unitPrice: product.unitPrice,
      reorderPoint: product.reorderPoint,
      reorderQuantity: product.reorderQuantity,
      isActive: product.isActive,
    },
  });

  const unitOptions = unitOfMeasureEnum.options;

  // Reset form to current product values when dialog opens
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      reset({
        name: product.name,
        sku: product.sku,
        barcode: product.barcode,
        description: product.description,
        categoryId: product.categoryId,
        unitOfMeasure: product.unitOfMeasure,
        unitPrice: product.unitPrice,
        reorderPoint: product.reorderPoint,
        reorderQuantity: product.reorderQuantity,
        isActive: product.isActive,
      });
    }
    setOpen(isOpen);
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      const { sku, ...payload } = data;

      await mutateAsync({ productId: product.id, data: payload });
      toast.success('Product Updated Successfully');
      setOpen(false);
    } catch (error) {
      console.log(error.response);
      toast.error('Failed to update product. Please try again.');
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button variant='ghost' size='icon' className='rounded-md'>
            <Pencil className='h-4 w-4' />
            <span className='sr-only'>Edit product</span>
          </Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-3xl'>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
              <DialogDescription>
                Update the details for <strong>{product.name}</strong>.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <div className='grid grid-cols-[2fr_1fr_1fr] gap-2'>
                <Field>
                  <FieldLabel htmlFor='product-name'>Product Name</FieldLabel>
                  <Input
                    {...register('name')}
                    id='product-name'
                    placeholder='Enter product name'
                  />
                  {errors.name && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.name.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-sku'>SKU</FieldLabel>
                  <Input
                    className={cn(errors.sku?.message ? 'bg-red-50' : '')}
                    {...register('sku')}
                    id='product-sku'
                    placeholder='Enter product SKU'
                    disabled
                  />
                  {errors.sku && (
                    <p className='text-xs text-red-500 mt-1'>
                      {errors.sku.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-barcode'>Barcode</FieldLabel>
                  <Input
                    className={cn(errors.barcode?.message ? 'bg-red-50' : '')}
                    {...register('barcode')}
                    id='product-barcode'
                    placeholder='Enter product barcode'
                  />
                  {errors.barcode && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.barcode.message}
                    </p>
                  )}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor='product-description'>
                  Description
                </FieldLabel>
                <Input
                  {...register('description')}
                  id='product-description'
                  placeholder='Enter product description'
                />
                {errors.description && (
                  <p className='text-sm text-red-500 mt-1'>
                    {errors.description.message}
                  </p>
                )}
              </Field>

              <div className='grid grid-cols-2 gap-2'>
                <Field>
                  <FieldLabel htmlFor='product-category'>Category</FieldLabel>
                  <Controller
                    control={control}
                    name='categoryId'
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id='product-category' className='w-full'>
                          <SelectValue placeholder='Select category' />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.categoryId.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-unit'>Unit</FieldLabel>
                  <Controller
                    control={control}
                    name='unitOfMeasure'
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id='product-unit' className='w-full'>
                          <SelectValue placeholder='Select unit' />
                        </SelectTrigger>
                        <SelectContent>
                          {unitOptions.map((option) => {
                            const label =
                              option.charAt(0).toUpperCase() + option.slice(1);
                            return (
                              <SelectItem key={option} value={option}>
                                {label}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.unitOfMeasure && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.unitOfMeasure.message}
                    </p>
                  )}
                </Field>
              </div>

              <div className='grid grid-cols-3 gap-2'>
                <Field className='relative'>
                  <FieldLabel htmlFor='unit-price'>Unit Price</FieldLabel>
                  <span className='absolute left-3 top-3/5 text-muted-foreground z-0 pointer-events-none'>
                    ₦
                  </span>
                  <Input
                    {...register('unitPrice', { valueAsNumber: true })}
                    id='unit-price'
                    type='number'
                    placeholder='0.00'
                    className='pl-7'
                  />
                  {errors.unitPrice && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.unitPrice.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='reorder-point'>Reorder Point</FieldLabel>
                  <Input
                    {...register('reorderPoint', { valueAsNumber: true })}
                    id='reorder-point'
                    type='number'
                    placeholder='0'
                  />
                  {errors.reorderPoint && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.reorderPoint.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='order-qty'>Reorder Quantity</FieldLabel>
                  <Input
                    {...register('reorderQuantity', { valueAsNumber: true })}
                    id='order-qty'
                    type='number'
                    placeholder='0'
                  />
                  {errors.reorderQuantity && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.reorderQuantity.message}
                    </p>
                  )}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor='active-status'>Active Status</FieldLabel>
                <Controller
                  control={control}
                  name='isActive'
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      id='active-status'
                    />
                  )}
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant='outline' type='button'>
                  Cancel
                </Button>
              </DialogClose>
              <Button type='submit'>
                {isPending ? <SpinLoader /> : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EditProduct;
