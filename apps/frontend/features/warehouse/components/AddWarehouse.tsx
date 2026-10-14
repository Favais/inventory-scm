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
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  useCreateWarehouse,
  type CreateWarehouseInput,
} from '../hooks/useCreateWarehouse';

const AddWarehouse = () => {
  const [open, setOpen] = useState(false);
  const { mutateAsync, isPending } = useCreateWarehouse();
  const { register, handleSubmit, reset } = useForm<CreateWarehouseInput>({
    defaultValues: {
      code: '',
      name: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      managerId: '',
    },
  });

  const onSubmit = async (data: CreateWarehouseInput) => {
    try {
      await mutateAsync(data);
      toast.success('Warehouse created successfully');
      reset();
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to create warehouse',
      );
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>Add Warehouse</Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-2xl'>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Add Warehouse</DialogTitle>
              <DialogDescription>
                Fill in the details for the new warehouse.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup className='mt-4'>
              <div className='grid gap-3 sm:grid-cols-2'>
                <Field>
                  <FieldLabel htmlFor='warehouse-name'>
                    Warehouse Name
                  </FieldLabel>
                  <Input
                    {...register('name', { required: true })}
                    id='warehouse-name'
                    placeholder='Enter warehouse name'
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='warehouse-code'>
                    Warehouse Code
                  </FieldLabel>
                  <Input
                    {...register('code', { required: true })}
                    id='warehouse-code'
                    placeholder='Enter warehouse code'
                    required
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor='warehouse-address'>Address</FieldLabel>
                <Input
                  {...register('address', { required: true })}
                  id='warehouse-address'
                  placeholder='Enter street address'
                  required
                />
              </Field>
              <div className='grid gap-3 sm:grid-cols-2'>
                <Field>
                  <FieldLabel htmlFor='warehouse-city'>City</FieldLabel>
                  <Input
                    {...register('city', { required: true })}
                    id='warehouse-city'
                    placeholder='Enter city'
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='warehouse-state'>State</FieldLabel>
                  <Input
                    {...register('state', { required: true })}
                    id='warehouse-state'
                    placeholder='Enter state'
                    required
                  />
                </Field>
              </div>
              <div className='grid gap-3 sm:grid-cols-2'>
                <Field>
                  <FieldLabel htmlFor='warehouse-country'>Country</FieldLabel>
                  <Input
                    {...register('country', { required: true })}
                    id='warehouse-country'
                    placeholder='Enter country'
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor='warehouse-postal-code'>
                    Postal Code
                  </FieldLabel>
                  <Input
                    {...register('postalCode', { required: true })}
                    id='warehouse-postal-code'
                    placeholder='Enter postal code'
                    required
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor='warehouse-manager-id'>
                  Manager ID
                </FieldLabel>
                <Input
                  {...register('managerId', { required: true })}
                  id='warehouse-manager-id'
                  placeholder='Enter manager user ID'
                  required
                />
              </Field>
            </FieldGroup>
            <DialogFooter className='mt-4'>
              <DialogClose asChild>
                <Button variant='outline'>Cancel</Button>
              </DialogClose>
              <Button type='submit' disabled={isPending}>
                {isPending ? <SpinLoader /> : 'Create Warehouse'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddWarehouse;