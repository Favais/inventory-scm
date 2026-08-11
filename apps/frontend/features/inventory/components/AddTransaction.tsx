import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useCategories } from '@/features/categories/hooks/useCategories';
import useProducts from '@/features/products/hooks/useProducts';
import { useDebounce } from '@/hooks/useDebounce';
import { param } from 'motion/react-client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useInventory } from '../hooks/useInventory';
import { Plus } from 'lucide-react';
import { Product } from '@/types/product.types';
import { StockTransactionItemFormData } from '@/schemas/src/transactionItem.schema';
import { TransactionItem } from '@/schemas/src/transaction.schema';
import { set } from 'zod';

const AddTransaction = ({
  append,
}: {
  append: (item: TransactionItem) => void;
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [productSearch, setProductSearch] = React.useState('');
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Product | null>(null);
  const { register, reset, handleSubmit, setValue } = useForm<TransactionItem>({
    defaultValues: {
      productId: '',
      quantity: 0,
      unitCost: 0,
    },
  });

  const debouncedSearch = useDebounce(productSearch, 500);

  const query = React.useMemo(() => {
    const params = new URLSearchParams();

    if (debouncedSearch) {
      params.append('search', debouncedSearch);
    }

    return params.toString();
  }, [debouncedSearch]);

  const { data: categories } = useCategories();
  // const { data: inventoryData } = useInventory(query);
  const { data: productsData } = useProducts(query);

  const product: Product[] = React.useMemo(() => {
    if (!productsData) return [];
    return productsData.products.map((item) => ({
      ...item,
    }));
  }, [productsData]);

  const handleAddItem = (data: TransactionItem) => {
    append(data);
    setIsOpen(false);
    reset();
    setSelected(null);
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant='outline' className=''>
            <span className='flex items-center gap-2'>
              <Plus className=' h-4 w-4' />
              Add Product
            </span>
          </Button>
        </DialogTrigger>
        <DialogContent aria-description=''>
          <div className='space-y-4'>
            <DialogHeader>
              <DialogTitle>Inventory Transaction</DialogTitle>
            </DialogHeader>
            <div className='bg-white rounded-lg p-4'>
              <FieldGroup className=''>
                <Field className='w-full'>
                  <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant='outline'
                        role='combobox'
                        className='w-full justify-between'
                      >
                        <span className='truncate'>
                          {selected ? `${selected.name}` : 'Select Product'}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className='w-full p-0'>
                      <Command>
                        <CommandInput
                          value={productSearch}
                          onValueChange={setProductSearch}
                          placeholder='Search product...'
                        />
                        <CommandList>
                          <CommandEmpty>No products found.</CommandEmpty>
                          {product?.map((product) => (
                            <CommandItem
                              key={product.id}
                              value={product.name}
                              onSelect={() => {
                                setSelected(product);
                                setValue('product', product);
                                setValue('productId', product.id);
                                setIsSearchOpen(false);
                              }}
                            >
                              {product.name}
                            </CommandItem>
                          ))}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </Field>
              </FieldGroup>
              <Separator className='my-2' />
              <FieldGroup className='gap-3'>
                <Field>
                  <Label htmlFor='quantity' id='quantity'>
                    Quantity
                  </Label>
                  <Input
                    id='quantity'
                    type='number'
                    placeholder='Quantity'
                    {...register('quantity', { valueAsNumber: true })}
                  />
                </Field>
                <Field>
                  <Label htmlFor='unitCost' id='unitCost'>
                    Unit Cost
                  </Label>
                  <Input
                    id='unitCost'
                    type='number'
                    placeholder='Unit Cost'
                    {...register('unitCost', { valueAsNumber: true })}
                  />
                </Field>
              </FieldGroup>
            </div>
            <DialogFooter>
              <Button
                variant='default'
                type='button'
                className=''
                onClick={handleSubmit(handleAddItem)}
              >
                Submit
              </Button>
              <Button
                variant='outline'
                onClick={() => {
                  setIsOpen(false);
                  reset();
                  setSelected(null);
                }}
                className=''
              >
                Cancel
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddTransaction;
