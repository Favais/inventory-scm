import React from 'react';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../../../components/ui/sheet';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Eye, Package } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product.types';
import { nairaFormatCurrency } from '@/lib/utils/formatCurrency';

function MetaRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  if (!value) return null;
  return (
    <div className='flex flex-col gap-0.5'>
      <span className='text-[11px] uppercase tracking-wide text-muted-foreground'>
        {label}
      </span>
      <span className={cn('text-[13px] text-foreground', mono && 'font-mono')}>
        {value}
      </span>
    </div>
  );
}

const ProductDetails = ({ product }: { product: Product }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const createdBy =
    [product.createdBy?.firstName, product.createdBy?.lastName]
      .filter(Boolean)
      .join(' ') || '—';

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      {/* ── trigger ── */}
      <SheetTrigger asChild>
        <Button size='icon' variant='ghost' aria-label='View product details'>
          <Eye className='h-4 w-4' />
        </Button>
      </SheetTrigger>

      <SheetContent
        side='right'
        className='flex w-full max-w-lg! flex-col gap-0 p-0'
      >
        <SheetHeader className='border-b px-6 py-5'>
          <SheetTitle className='text-base font-medium'>
            Product details
          </SheetTitle>
          <SheetDescription className='text-xs'>
            Detailed information about the selected product.
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto px-6 py-5 space-y-5'>
          <div className='relative flex h-44 w-full items-center justify-center overflow-hidden rounded-lg border bg-muted'>
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className='object-contain p-4'
              />
            ) : (
              <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                <Package className='h-10 w-10' />
                <span className='text-[11px]'>No image available</span>
              </div>
            )}
          </div>

          <div className='flex items-start justify-between gap-3'>
            <div className='min-w-0 flex-1'>
              <div className='mb-1 flex flex-wrap items-center gap-2'>
                <h2 className='truncate text-[17px] font-medium leading-tight'>
                  {product.name}
                </h2>
                <Badge variant='secondary' className='shrink-0 text-[11px]'>
                  {product.category?.name ?? 'Uncategorized'}
                </Badge>
              </div>
            </div>
            <p className='shrink-0 text-xl font-medium tabular-nums'>
              {nairaFormatCurrency(Number(product.unitPrice))}
            </p>
          </div>

          {product.description ? (
            <p className='text-[13px] leading-relaxed text-muted-foreground'>
              {product.description}
            </p>
          ) : (
            <p className='text-[13px] italic text-muted-foreground'>
              No description available.
            </p>
          )}

          <Separator />

          <div>
            <p className='mb-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground'>
              Product metadata
            </p>
            <div className='grid grid-cols-2 gap-x-4 gap-y-4'>
              <MetaRow label='SKU' value={product.sku} mono />
              <MetaRow label='Barcode' value={product.barcode} mono />
              <MetaRow label='Unit of measure' value={product.unitOfMeasure} />
              <MetaRow label='Reorder point' value={product.reorderPoint} />
              <MetaRow label='Reorder qty' value={product.reorderQuantity} />
              <MetaRow label='Created by' value={createdBy} />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ProductDetails;
