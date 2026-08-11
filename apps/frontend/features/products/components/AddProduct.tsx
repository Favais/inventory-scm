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
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { cn } from '@/lib/utils';
import { ProductFormValues, productSchema, unitOfMeasureEnum } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCreateProduct } from '../hooks/useCreateProduct';

const AddProduct = () => {
  const [open, setOpen] = useState(false);

  const { data: categories } = useCategories();

  const { mutateAsync, isPending } = useCreateProduct();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      sku: '',
      barcode: '',
      description: '',
      categoryId: '',
      unitOfMeasure: undefined,
      unitPrice: 0,
      reorderPoint: 0,
      reorderQuantity: 0,
      isActive: false,
    },
  });

  const unitOptions = unitOfMeasureEnum.options;

  const onSubmit = async (data: ProductFormValues) => {
    try {
      await mutateAsync(data);
      toast.success('Product Created Successfully');

      reset();
      setOpen(false);
    } catch (error) {
      console.error('Error creating product:', error.response?.data);
      toast.error('Failed to create product. Please try again.');
    }
  };
  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className='rounded-md'>Add Product</Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-3xl' aria-description=''>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Add Product</DialogTitle>
              <DialogDescription>
                Fill in the details for the new product.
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
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-sku'>SKU</FieldLabel>
                  <Input
                    className={cn(errors.sku?.message ? ' bg-red-50' : '')}
                    {...(register('sku') ?? {})}
                    id='product-sku'
                    placeholder='Enter product SKU'
                  />
                  {errors.sku && (
                    <p className='text-sm text-red-500 mt-1'>
                      {errors.sku.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-barcode'>Barcode</FieldLabel>
                  <Input
                    className={cn(errors.barcode?.message ? ' bg-red-50' : '')}
                    {...(register('barcode') ?? {})}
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
              <Field className=''>
                <FieldLabel htmlFor='product-description'>
                  Description
                </FieldLabel>
                <Input
                  className=''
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
              {/* <Separator className='' /> */}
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
                </Field>
              </div>
              {/* <Separator className='' /> */}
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
                </Field>
                <Field>
                  <FieldLabel htmlFor='order-qty'>Reorder Quantity</FieldLabel>
                  <Input
                    {...register('reorderQuantity', { valueAsNumber: true })}
                    id='order-qty'
                    type='number'
                    placeholder='0'
                  />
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
                <Button variant='outline'>Cancel</Button>
              </DialogClose>
              <Button type='submit' disabled={isPending}>
                {isPending ? <SpinLoader /> : 'Save Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddProduct;
