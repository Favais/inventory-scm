'use client';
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
import React from 'react';
import { Controller, useForm } from 'react-hook-form';

const categoryOptions: string[] = [
  'All',
  'Self-Help',
  'Finance',
  'Fiction',
  'Education',
  'Programming',
  'Fantasy',
  'Business',
  'Productivity',
];

const UNIT_OPTIONS = [
  { label: 'Pieces (pcs)', value: 'pcs' },
  { label: 'Boxes', value: 'boxes' },
  { label: 'Cartons', value: 'cartons' },
  { label: 'Kilograms (kg)', value: 'kg' },
  { label: 'Grams (g)', value: 'g' },
  { label: 'Liters (L)', value: 'liters' },
  { label: 'Milliliters (ml)', value: 'ml' },
];
const AddProduct = () => {
  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      productName: '',
      sku: '',
      barcode: '',
      description: '',
      category: '',
      unit: '',
      price: 0,
      reorderPoint: 0,
      reorderQuantity: 0,
      activeStatus: false,
    },
  });

  const onSubmit = (data: any) => {
    console.log(data);
  };
  return (
    <div>
      <Dialog>
        <DialogTrigger asChild>
          <Button className='rounded-md'>Add Product</Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-3xl'>
          <form
            onSubmit={handleSubmit((data) => {
              console.log(data);
            })}
          >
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
                    {...register('productName')}
                    id='product-name'
                    placeholder='Enter product name'
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-sku'>SKU</FieldLabel>
                  <Input
                    {...register('sku')}
                    id='product-sku'
                    placeholder='Enter product SKU'
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='product-barcode'>Barcode</FieldLabel>
                  <Input
                    {...register('barcode')}
                    id='product-barcode'
                    placeholder='Enter product barcode'
                  />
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
              </Field>
              {/* <Separator className='' /> */}
              <div className='grid grid-cols-2 gap-2'>
                <Field>
                  <FieldLabel htmlFor='product-category'>Category</FieldLabel>
                  <Controller
                    control={control}
                    name='category'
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
                            <SelectItem key={option} value={option}>
                              {option}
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
                    name='unit'
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id='product-unit' className='w-full'>
                          <SelectValue placeholder='Select unit' />
                        </SelectTrigger>
                        <SelectContent>
                          {UNIT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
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
                    {...register('price')}
                    id='unit-price'
                    type='number'
                    placeholder='0.00'
                    className='pl-7'
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='reorder-point'>Reorder Point</FieldLabel>
                  <Input
                    {...register('reorderPoint')}
                    id='reorder-point'
                    type='number'
                    placeholder='0'
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='order-qty'>Reorder Quantity</FieldLabel>
                  <Input
                    {...register('reorderQuantity')}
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
                  name='activeStatus'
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
              <Button type='submit'>Save Product</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddProduct;
