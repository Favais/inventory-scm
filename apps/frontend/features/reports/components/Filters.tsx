import { ReportProps } from '@/app/(app)/reports-analytics/page';
import { Input } from '@/components/ui/input';

const Filters = ({
  searchParams,
  warehouses = [],
  categories = [],
  updateParam,
}: ReportProps) => {
  return (
    <div className='flex flex-wrap items-end gap-3 rounded-lg border bg-white p-3'>
      <label className='space-y-1 text-sm'>
        <span>Start date</span>
        <Input
          type='date'
          value={searchParams.get('startDate') ?? ''}
          onChange={(event) => updateParam('startDate', event.target.value)}
        />
      </label>
      <label className='space-y-1 text-sm'>
        <span>End date</span>
        <Input
          type='date'
          value={searchParams.get('endDate') ?? ''}
          onChange={(event) => updateParam('endDate', event.target.value)}
        />
      </label>
      <label className='space-y-1 text-sm'>
        <span>Warehouse</span>
        <select
          className='h-9 rounded-md border px-2'
          value={searchParams.get('warehouseId') ?? ''}
          onChange={(event) => updateParam('warehouseId', event.target.value)}
        >
          <option value=''>All warehouses</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name}
            </option>
          ))}
        </select>
      </label>
      <label className='space-y-1 text-sm'>
        <span>Category</span>
        <select
          className='h-9 rounded-md border px-2'
          value={searchParams.get('categoryId') ?? ''}
          onChange={(event) => updateParam('categoryId', event.target.value)}
        >
          <option value=''>All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};

export default Filters;
