'use client';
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
import { useEffect, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { Field, FieldLabel } from '../ui/field';
import { Calendar } from '../ui/calendar';
import { FilterConfig } from '@/types/filter.types';
import { Slider } from '../ui/slider';
import {
  ProductFilters,
  useProductFilters,
} from '@/features/products/hooks/useProductFilters';
import { Switch } from '../ui/switch';

export const ORDER_STATUS = [
  'All',
  'Pending',
  'Processing',
  'Completed',
  'Cancelled',
] as const;

export const PAYMENT_STATUS = ['All', 'Paid', 'Pending', 'Partial'] as const;

const Filter = ({
  table,
  filtersSetup,
}: {
  table: any;
  filtersSetup: FilterConfig[];
}) => {
  const { updateFilters, filters } = useProductFilters();
  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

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
          {filtersSetup.map((filter) => {
            const value = localFilters[filter.id as keyof ProductFilters];
            switch (filter.type) {
              case 'select':
                return (
                  <Field className='' key={filter.id}>
                    <FieldLabel className=''>{filter.label}</FieldLabel>
                    <div>
                      <Select
                        defaultValue='All'
                        value={(value as string | null) || ''}
                        onValueChange={(value) =>
                          setLocalFilters((prev) => ({
                            ...prev,
                            [filter.id]: value,
                          }))
                        }
                      >
                        <SelectTrigger className='w-full max-w-48'>
                          <SelectValue
                            placeholder={`Select a ${filter.label}`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>{filter.label}</SelectLabel>
                            <SelectItem value='all'>All</SelectItem>
                            {filter.options?.map((option) => (
                              <SelectItem
                                key={option.value ? option.value : option}
                                value={option.value ? option.value : option}
                              >
                                {option.label ? option.label : option}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </Field>
                );
              case 'date': {
                return (
                  <Field className='mx-auto' key={filter.id}>
                    <FieldLabel htmlFor='date-picker-range'>
                      {filter.label}
                    </FieldLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          id='date-picker-range'
                          variant='outline'
                          className='justify-start'
                        >
                          <CalendarIcon />
                          {value?.from ? (
                            value.to ? (
                              <>
                                {format(value.from, 'LLL dd, y')} -{' '}
                                {format(value.to, 'LLL dd, y')}
                              </>
                            ) : (
                              format(value.from, 'LLL dd, y')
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
                          defaultMonth={value?.from}
                          selected={value}
                          onSelect={(range) => {
                            column.setFilterValue(range);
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
                );
              }
              case 'numberRange': {
                return (
                  <Field key={filter.id} className='mx-auto'>
                    <FieldLabel htmlFor='amount-range'>
                      {filter.label}
                    </FieldLabel>
                    <Slider
                      value={(value as number[]) || [0, 1000000]}
                      min={0}
                      max={1000000}
                      step={1000}
                      onValueChange={(newValue) =>
                        setLocalFilters((prev) => ({
                          ...prev,
                          [filter.id]: newValue,
                        }))
                      }
                    />
                    <div className='flex items-center gap-4 mt-2'>
                      <Input
                        id='amount-range'
                        placeholder='Min'
                        type='number'
                        value={Array.isArray(value) ? value[0] : ('' as string)}
                        onChange={(e) =>
                          setLocalFilters((prev) => ({
                            ...prev,
                            [filter.id]: [e.target.value],
                          }))
                        }
                      />
                      <span className='-mx-2 text-sm'>-</span>
                      <Input
                        placeholder='Max'
                        type='number'
                        value={Array.isArray(value) ? value[1] : ('' as string)}
                        onChange={(e) =>
                          setLocalFilters((prev) => ({
                            ...prev,
                            [filter.id]: [prev[0], e.target.value],
                          }))
                        }
                      />
                    </div>
                  </Field>
                );
              }
              case 'switch': {
                return (
                  <Field key={filter.id} className='mx-auto'>
                    <FieldLabel htmlFor={filter.id}>{filter.label}</FieldLabel>
                    <Switch
                      id={filter.id}
                      checked={Boolean(value ?? false)}
                      onCheckedChange={(checked) =>
                        setLocalFilters((prev) => ({
                          ...prev,
                          [filter.id]: checked,
                        }))
                      }
                    />
                  </Field>
                );
              }
              default:
                return null;
            }
          })}
          <Button
            onClick={() => updateFilters(localFilters)}
            className='w-full'
          >
            Apply Filters
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default Filter;
