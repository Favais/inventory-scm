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
import { Plus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import React from 'react';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Controller, useForm } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CategoryFormValues,
  categorySchema,
} from '@/schemas/src/category.schema';
import { toast } from 'sonner';
import { useCreateCategory } from '@/features/categories/hooks/useCreateCategory';
import { Button } from '@/components/ui/button';
import SpinLoader from '@/components/SpinLoader';

const AddCategory = () => {
  const [open, setOpen] = React.useState(false);
  const { data: categories } = useCategories();
  const { mutateAsync, isPending } = useCreateCategory();
  const { register, handleSubmit, control, reset } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      description: '',
      parentId: undefined,
    },
  });

  const onSubmit = async (data: CategoryFormValues) => {
    try {
      await mutateAsync(data);
      toast.success('Category created successfully');
      reset();
      setOpen(false);
    } catch (error) {
      toast.error('Failed to create category');
    }
  };

  return (
    <div className=''>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Card className='flex items-center justify-center bg-transparent/10 border-dashed border-2 border-muted text-muted-foreground cursor-pointer h-full'>
            <Plus />
            <span>Add Category</span>
          </Card>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Category</DialogTitle>
            <DialogDescription>
              Fill in the details for the new category.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor='category-name'>Category Name</FieldLabel>
                <Input
                  {...register('name')}
                  id='category-name'
                  placeholder='Enter category name'
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='category-description'>
                  Description
                </FieldLabel>
                <Input
                  {...register('description')}
                  id='category-description'
                  placeholder='Enter category description'
                />
              </Field>
              <Field>
                <FieldLabel htmlFor='category-parent'>
                  Parent Category
                </FieldLabel>
                <Controller
                  name='parentId'
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id='category-parent' className='w-full'>
                        <SelectValue placeholder='Select parent category' />
                      </SelectTrigger>
                      <SelectContent>
                        {categories
                          ?.filter((cat) => !cat.parentId)
                          .map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </FieldGroup>
            <DialogFooter className='mt-3'>
              <DialogClose asChild>
                <Button variant='outline'>Cancel</Button>
              </DialogClose>
              <Button type='submit' disabled={isPending}>
                {isPending ? <SpinLoader /> : 'Create Category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddCategory;
