import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useDeleteProduct } from '@/features/products/hooks/useDeleteProduct';
import { Trash2 } from 'lucide-react';
import React from 'react';

const DeleteProduct = ({ productId }: { productId: string }) => {
  const [open, setOpen] = React.useState(false);
  const { mutateAsync, isPending } = useDeleteProduct();
  const handleDelete = ({ productId }: { productId: string }) => {
    try {
      mutateAsync({ productId });
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };
  return (
    <div>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button size='icon' variant='ghost' aria-label='Delete product'>
            <Trash2 className='w-4 h-4 text-red-500' />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              product.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDelete({ productId })}
              disabled={isPending}
              className='bg-red-500 hover:bg-red-600'
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DeleteProduct;
