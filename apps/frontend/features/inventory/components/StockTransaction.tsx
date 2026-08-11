import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import React, { useEffect } from 'react';
import AddTransaction from './AddTransaction';
import { Field } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateStockTransactionFormData,
  CreateStockTransactionPayload,
  createStockTransactionSchema,
  TransactionItem,
  transactionItemSchema,
} from '@/schemas/src/transaction.schema';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useCreateTransaction } from '@/features/transactions/hooks/useCreateTransaction';
import { toast } from 'sonner';

const transactionTypes = [
  { value: 'RECEIPT', label: 'Receipt' },
  { value: 'ISSUE', label: 'Issue' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'ADJUSTMENT', label: 'Adjustment' },
];

const StockTransaction = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const {
    register,
    reset,
    watch,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createStockTransactionSchema),
  });
  const { data: warehouses, isLoading } = useWarehouses();
  const { mutateAsync, isPending } = useCreateTransaction();
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  });
  const transactionType = watch('transactionType');

  const onsubmit = async (data: CreateStockTransactionFormData) => {
    const payLoad: CreateStockTransactionPayload = {
      ...data,
      items: data.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitCost: item.unitCost,
      })),
    };
    try {
      await mutateAsync(payLoad);
      reset();
      toast.success('Transaction created successfully');
      setIsOpen(false);
    } catch (error) {
      toast.error('Error creating transaction');
      console.error('Error creating transaction:', error);
    }
  };

  useEffect(() => {
    console.log(errors);
  }, [errors]);

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button>Open Stock Transaction</Button>
        </DialogTrigger>
        <DialogContent className=' max-w-5xl!'>
          <DialogHeader>
            <DialogTitle>Stock Transaction</DialogTitle>
          </DialogHeader>
          <form className=' min-w-0' onSubmit={handleSubmit(onsubmit)}>
            <div className='grid grid-cols-2 divide-x gap-4'>
              <div className='pr-3'>
                <Field>
                  <Label htmlFor='reason' id='reason'>
                    Transaction Type
                  </Label>
                  <Controller
                    control={control}
                    name='transactionType'
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger id='reason' className='w-full'>
                          <SelectValue placeholder='Select transaction type' />
                        </SelectTrigger>
                        <SelectContent>
                          {transactionTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Separator className='my-4' />
                <div className='space-y-3'>
                  {transactionType === 'RECEIPT' && (
                    <div className='space-y-3'>
                      <Field>
                        <Label htmlFor='destinationWarehouseId'>
                          Destination Warehouse
                        </Label>
                        <Controller
                          control={control}
                          name='destinationWarehouseId'
                          render={({ field }) => (
                            <Select
                              id='destinationWarehouseId'
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className='w-full'>
                                <SelectValue placeholder='Select destination warehouse' />
                              </SelectTrigger>
                              <SelectContent>
                                {warehouses?.map((warehouse) => (
                                  <SelectItem
                                    key={warehouse.id}
                                    value={warehouse.id}
                                  >
                                    {warehouse.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </Field>
                      <Field>
                        <Label htmlFor='supplier'>Supplier</Label>
                        <Controller
                          control={control}
                          name='supplierId'
                          render={({ field }) => (
                            <Select
                              id='supplier'
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className='w-full'>
                                <SelectValue placeholder='Select supplier' />
                              </SelectTrigger>
                              <SelectContent>
                                {/* Map through suppliers and render SelectItem for each */}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </Field>
                    </div>
                  )}
                  {transactionType === 'ISSUE' && (
                    <Field>
                      <Label>Source Warehouse</Label>
                      <Controller
                        control={control}
                        name='sourceWarehouseId'
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select source warehouse' />
                            </SelectTrigger>
                            <SelectContent>
                              {warehouses?.map((warehouse) => (
                                <SelectItem
                                  key={warehouse.id}
                                  value={warehouse.id}
                                >
                                  {warehouse.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                  )}
                  {transactionType === 'TRANSFER' && (
                    <div className='space-y-3'>
                      <Field>
                        <Label>Source Warehouse</Label>
                        <Controller {...register('sourceWarehouseId')}>
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='Select source warehouse' />
                          </SelectTrigger>
                          <SelectContent>
                            {warehouses?.map((warehouse) => (
                              <SelectItem
                                key={warehouse.id}
                                value={warehouse.id}
                              >
                                {warehouse.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Controller>
                      </Field>
                      <Field>
                        <Label>Destination Warehouse</Label>
                        <Select
                          id='destinationWarehouseId'
                          {...register('destinationWarehouseId')}
                        >
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='Select destination warehouse' />
                          </SelectTrigger>
                          <SelectContent>
                            {warehouses?.map((warehouse) => (
                              <SelectItem
                                key={warehouse.id}
                                value={warehouse.id}
                              >
                                {warehouse.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                  )}
                  {transactionType === 'ADJUSTMENT' && (
                    <Field>
                      <Label>Warehouse</Label>
                      <Select id='warehouseId' {...register('warehouseId')}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select warehouse' />
                        </SelectTrigger>
                        <SelectContent>
                          {warehouses?.map((warehouse) => (
                            <SelectItem key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                  {transactionType && (
                    <Field>
                      <Label htmlFor='note' id='note'>
                        Note
                      </Label>
                      <Input
                        id='note'
                        placeholder='Enter note for transaction'
                        {...register('notes')}
                      />
                    </Field>
                  )}
                </div>
              </div>
              <div className='min-w-0 '>
                <Table className='w-full mt-4 border border-gray-300'>
                  <TableHeader>
                    <TableRow className='bg-gray-100'>
                      <TableHead>No.</TableHead>
                      <TableHead className='border border-gray-300 p-2'>
                        Product
                      </TableHead>
                      <TableHead className='border border-gray-300 p-2'>
                        Quantity
                      </TableHead>
                      <TableHead className='border border-gray-300 p-2'>
                        Unit Cost
                      </TableHead>
                      <TableHead className='border border-gray-300 p-2'>
                        Total Cost
                      </TableHead>
                      <TableHead className='border border-gray-300 p-2'>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.length > 0 ? (
                      fields.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className='border-b-2 p-2'>
                            {index + 1}
                          </TableCell>
                          <TableCell className='border-b-2 p-2'>
                            {item.product?.name || 'Product not found'}
                          </TableCell>
                          <TableCell className='border-b-2 p-2'>
                            <Input
                              type='number'
                              {...register(`items.${index}.quantity`, {
                                valueAsNumber: true,
                              })}
                            />
                          </TableCell>
                          <TableCell className='border-b-2 p-2'>
                            <Input
                              type='number'
                              {...register(`items.${index}.unitCost`, {
                                valueAsNumber: true,
                              })}
                            />
                          </TableCell>
                          <TableCell className='border-b-2 p-2'>
                            {item.quantity * item.unitCost}
                          </TableCell>
                          <TableCell className=''>
                            <Button
                              variant='destructive'
                              onClick={() => remove(index)}
                            >
                              <X size={10} />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className='text-center p-4'>
                          No items added yet.
                        </td>
                      </tr>
                    )}
                  </TableBody>
                </Table>
                <div className='flex justify-end mt-3'>
                  <AddTransaction append={append} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant='default' type='submit' className=''>
                Submit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StockTransaction;
