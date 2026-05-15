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
import { useCreateProduct } from '@/hooks/useCreateProduct';
import { cn } from '@/lib/utils';
import { ProductFormValues, productSchema, unitOfMeasureEnum } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export const categoryOptions = [
  {
    categoryId: '0857b0bb-7e2a-495f-832e-0d7d785f018a',
    label: 'Business & Finance',
  },
  {
    categoryId: '0c8c1ebc-2fc1-4082-bb4a-90ef30bcbdbd',
    label: 'Self-Help & Personal Development',
  },
  {
    categoryId: '24b89afe-fac1-4d84-bb92-9b008cb806b8',
    label: 'Science & Technology',
  },
  {
    categoryId: '3373e4a1-033c-47f3-b379-5e5f7fe88704',
    label: 'Laptops',
  },
  {
    categoryId: '3851bb4a-3355-4038-9a4c-30b6cfe61d78',
    label: 'Children & Kids',
  },
  {
    categoryId: '41392a37-b633-49bb-917c-5d63688eab82',
    label: 'Non-Fiction',
  },
  {
    categoryId: '62027733-7f9a-48b7-9482-d006d01d231f',
    label: 'Politics & Government',
  },
  {
    categoryId: 'a1c30625-1de8-4cdf-96cb-9ffbe1456fba',
    label: 'History',
  },
  {
    categoryId: 'aee93029-c19a-43e3-bf95-f727b59f7979',
    label: 'Academic & Textbooks',
  },
  {
    categoryId: 'b56b33e8-e805-45c4-8d2c-7260dcdb0b87',
    label: 'Religion & Spirituality',
  },
  {
    categoryId: 'ba73b52c-7a23-4447-8ffd-b713d4d5e683',
    label: 'Fiction',
  },
  {
    categoryId: 'ca8452fa-6c28-40ef-8a10-4362282efe95',
    label: 'Comics & Graphic Novels',
  },
  {
    categoryId: 'cae45284-5dfb-44af-88a8-cee7e5a8ea05',
    label: 'Stationery',
  },
];

const AddProduct = () => {
  const [open, setOpen] = useState(false);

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
      console.log(data);

      await mutateAsync(data);
      toast.success('Product Created Successfully');

      reset();
      setOpen(false);
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Failed to create product. Please try again.');
    }
  };
  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className='rounded-md'>Add Product</Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-3xl'>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Add Product</DialogTitle>
              <DialogDescription>
                Fill in the details for the new product.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <div className='grid grid-cols-[2fr_1fr_1fr] gap-2'>
                {/* Two-column layout for better organization */}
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
                          {categoryOptions.map((option) => (
                            <SelectItem
                              key={option.categoryId}
                              value={option.categoryId}
                            >
                              {option.label}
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
