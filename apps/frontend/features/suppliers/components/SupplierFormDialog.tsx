'use client';

import SpinLoader from '@/components/SpinLoader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  useCreateSupplier,
  useUpdateSupplier,
} from '@/features/suppliers/hooks/useSuppliers';
import { Supplier, SupplierInput } from '@/types/supplier.types';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

const emptySupplier: SupplierInput = {
  code: '',
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  paymentTerms: '',
};

interface SupplierFormValues extends SupplierInput {
  isActive: boolean;
}

const SupplierFormDialog = ({
  open,
  onOpenChange,
  supplier,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: Supplier | null;
}) => {
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier();
  const { register, handleSubmit, reset } = useForm<SupplierFormValues>({
    defaultValues: { ...emptySupplier, isActive: true },
  });
  const isPending = createSupplier.isPending || updateSupplier.isPending;

  useEffect(() => {
    if (!open) return;
    reset(
      supplier
        ? {
            code: supplier.code,
            name: supplier.name,
            contactPerson: supplier.contactPerson ?? '',
            email: supplier.email ?? '',
            phone: supplier.phone ?? '',
            address: supplier.address ?? '',
            paymentTerms: supplier.paymentTerms ?? '',
            isActive: supplier.isActive,
          }
        : { ...emptySupplier, isActive: true },
    );
  }, [open, reset, supplier]);

  const onSubmit = async (form: SupplierFormValues) => {
    const optionalValue = (value?: string) => value?.trim() || undefined;
    const input: SupplierInput = {
      code: form.code.trim(),
      name: form.name.trim(),
      contactPerson: optionalValue(form.contactPerson),
      email: optionalValue(form.email),
      phone: optionalValue(form.phone),
      address: optionalValue(form.address),
      paymentTerms: optionalValue(form.paymentTerms),
    };

    try {
      if (supplier) {
        await updateSupplier.mutateAsync({
          id: supplier.id,
          input: { ...input, isActive: form.isActive },
        });
        toast.success('Supplier updated');
      } else {
        await createSupplier.mutateAsync(input);
        toast.success('Supplier created');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to save supplier',
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl'>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{supplier ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
            <DialogDescription>
              Manage the supplier record and its primary contact details.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className='mt-4'>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field>
                <FieldLabel htmlFor='supplier-code'>Supplier code</FieldLabel>
                <Input
                  id='supplier-code'
                  placeholder='e.g. SUP-001'
                  required
                  {...register('code', { required: true, minLength: 2 })}
                />
              </Field>
              {supplier && (
                <label className='flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    className='size-4 accent-primary'
                    {...register('isActive')}
                  />
                  Supplier is active
                </label>
              )}
              <Field>
                <FieldLabel htmlFor='supplier-name'>Supplier name</FieldLabel>
                <Input
                  id='supplier-name'
                  placeholder='Company name'
                  required
                  {...register('name', { required: true, minLength: 2 })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='supplier-contact'>Contact person</FieldLabel>
                <Input
                  id='supplier-contact'
                  placeholder='Primary contact'
                  {...register('contactPerson')}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='supplier-email'>Email</FieldLabel>
                <Input
                  id='supplier-email'
                  type='email'
                  placeholder='name@example.com'
                  {...register('email')}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='supplier-phone'>Phone</FieldLabel>
                <Input
                  id='supplier-phone'
                  type='tel'
                  placeholder='Phone number'
                  {...register('phone')}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='supplier-payment-terms'>
                  Payment terms
                </FieldLabel>
                <Input
                  id='supplier-payment-terms'
                  placeholder='e.g. Net 30'
                  {...register('paymentTerms')}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor='supplier-address'>Address</FieldLabel>
              <Input
                id='supplier-address'
                placeholder='Supplier address'
                {...register('address')}
              />
            </Field>
          </FieldGroup>
          <DialogFooter className='mt-5'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isPending}>
              {isPending ? (
                <SpinLoader />
              ) : supplier ? (
                'Save changes'
              ) : (
                'Create supplier'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SupplierFormDialog;
