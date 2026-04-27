import { CalendarIcon, ChevronDown, FilterIcon } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../ui/popover';
import { Input } from '../ui/input';
import { Separator } from '../ui/separator';
import { useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { Field, FieldLabel } from '../ui/field';
import { Calendar } from '../ui/calendar';

export const ORDER_STATUS = [
  'All',
  'Pending',
  'Processing',
  'Completed',
  'Cancelled',
] as const;

export const PAYMENT_STATUS = ['All', 'Paid', 'Pending', 'Partial'] as const;

function useColumnFilter(table, columnId) {
  const column = table.getColumn(columnId);

  return {
    value: column?.getFilterValue() ?? '',
    setValue: (val) => column?.setFilterValue(val || undefined),
  };
}
const Filter = ({ columnFilters, setColumnFilters, table }) => {
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 20),
    to: addDays(new Date(new Date().getFullYear(), 0, 20), 20),
  });
  const orderStatusFilter = useColumnFilter(table, 'orderStatus');
  const paymentStatusFilter = useColumnFilter(table, 'paymentStatus');
  const dateStatusFilter = useColumnFilter(table, 'date');

  return (
    <div>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            className='rounded-sm border-none shadow-none'
          >
            <FilterIcon size='20' />
            Filter
            <ChevronDown />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='gap-2'>
          <PopoverHeader>
            <PopoverTitle>Filter by</PopoverTitle>
          </PopoverHeader>
          <Field className=''>
            <FieldLabel className=''>Order Status</FieldLabel>
            <div>
              <Select
                value={orderStatusFilter.value ?? 'All'}
                onValueChange={(value) =>
                  orderStatusFilter.setValue(
                    value === 'All' ? undefined : value,
                  )
                }
              >
                <SelectTrigger className='w-full max-w-48'>
                  <SelectValue placeholder='Order Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Status</SelectLabel>
                    {ORDER_STATUS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </Field>
          <Separator />
          <Field className=''>
            <FieldLabel className=''>Payment Status</FieldLabel>
            <div>
              <Select
                value={paymentStatusFilter.value ?? 'All'}
                onValueChange={(value) =>
                  paymentStatusFilter.setValue(
                    value === 'All' ? undefined : value,
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Payment Status' />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Field>
          <Separator />
          <Field className='mx-auto'>
            <FieldLabel htmlFor='date-picker-range'>Date</FieldLabel>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id='date-picker-range'
                  variant='outline'
                  className='justify-start'
                >
                  <CalendarIcon />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, 'LLL dd, y')} -{' '}
                        {format(date.to, 'LLL dd, y')}
                      </>
                    ) : (
                      format(date.from, 'LLL dd, y')
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className='w-auto p-0 scale-75'
                align='center'
                side='right'
              >
                <Calendar
                  className='pb-9'
                  mode='range'
                  defaultMonth={date?.from}
                  selected={dateStatusFilter.value}
                  onSelect={(range) => {
                    dateStatusFilter.setValue(range);
                  }}
                  numberOfMonths={2}
                  classNames={{
                    // months: 'space-y-2',
                    // month: 'space-y-2',
                    // caption: 'flex justify-center pt-1 relative items-center',
                    // caption_label: 'text-sm font-medium',
                    // nav_button: 'h-6 w-6',
                    // table: 'w-full border-collapse space-y-1',
                    // head_row: 'flex',
                    // head_cell: 'text-muted-foreground w-8 text-xs',
                    // row: 'flex w-full mt-1',
                    // cell: 'h-8 w-8 text-center text-xs',
                    day: 'h-8 w-8 p-0 text-xs',
                    range_start: 'h-8 w-8',
                    range_end: 'h-4 w-4',
                  }}
                />
              </PopoverContent>
            </Popover>
          </Field>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default Filter;
