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
import { useEffect, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { Field, FieldLabel } from '../ui/field';
import { Calendar } from '../ui/calendar';
import { FilterConfig } from '@/types/filter.types';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';

export const ORDER_STATUS = [
  'All',
  'Pending',
  'Processing',
  'Completed',
  'Cancelled',
] as const;

export const PAYMENT_STATUS = ['All', 'Paid', 'Pending', 'Partial'] as const;

const Filter = <TFilters extends object>({
  filtersSetup,
  applyFilters,
  resetFilters,
  value,
}: {
  table?: unknown;
  filtersSetup: FilterConfig[];
  applyFilters: (filters: TFilters) => void;
  resetFilters?: () => void;
  value: TFilters;
}) => {
  const [localFilters, setLocalFilters] = useState(value);
  const [open, setOpen] = useState(false);
  const filterValues = localFilters as TFilters & Record<string, unknown>;

  const updateLocalFilter = (id: string, newValue: unknown) => {
    setLocalFilters(
      (previous) => ({ ...previous, [id]: newValue }) as TFilters,
    );
  };

  useEffect(() => {
    setLocalFilters(value);
  }, [value]);

  const handleApplyFilters = () => {
    applyFilters(localFilters);
    setOpen(false);
  };

  const handleResetFilters = () => {
    const clearedFilters = {
      ...value,
      ...Object.fromEntries(filtersSetup.map(({ id }) => [id, undefined])),
      ...('page' in value ? { page: 1 } : {}),
    } as TFilters;
    setLocalFilters(clearedFilters);
    if (resetFilters) {
      resetFilters();
    } else {
      applyFilters(clearedFilters);
    }
    setOpen(false);
  };

  return (
    <div>
      <Popover open={open} onOpenChange={setOpen}>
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
            const value = filterValues[filter.id];

            switch (filter.type) {
              case 'text':
                return (
                  <Field key={filter.id}>
                    <FieldLabel htmlFor={filter.id}>{filter.label}</FieldLabel>
                    <Input
                      id={filter.id}
                      value={String(value ?? '')}
                      onChange={(event) =>
                        updateLocalFilter(filter.id, event.target.value)
                      }
                    />
                  </Field>
                );
              case 'select':
                return (
                  <Field className='' key={filter.id}>
                    <FieldLabel className=''>{filter.label}</FieldLabel>
                    <div>
                      <Select
                        defaultValue='All'
                        value={(value as string | null) || ''}
                        onValueChange={(value) =>
                          updateLocalFilter(filter.id, value)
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
                                key={option.value}
                                value={option.value ? option.value : ''}
                              >
                                {option.label ? option.label : ''}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </Field>
                );
              case 'date': {
                const dateRange = value as DateRange | undefined;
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
                          {dateRange?.from ? (
                            dateRange.to ? (
                              <>
                                {format(dateRange.from, 'LLL dd, y')} -{' '}
                                {format(dateRange.to, 'LLL dd, y')}
                              </>
                            ) : (
                              format(dateRange.from, 'LLL dd, y')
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
                          defaultMonth={dateRange?.from}
                          selected={dateRange}
                          onSelect={(range) =>
                            updateLocalFilter(filter.id, range)
                          }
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
                      value={[
                        Number(filterValues[filter.range?.min ?? '']) || 0,
                        Number(filterValues[filter.range?.max ?? '']) ||
                          1000000,
                      ]}
                      min={0}
                      max={1000000}
                      step={1000}
                      onValueChange={(newValue) => {
                        updateLocalFilter(filter.range?.min ?? '', newValue[0]);
                        updateLocalFilter(filter.range?.max ?? '', newValue[1]);
                      }}
                    />
                    <div className='flex items-center gap-4 mt-2'>
                      <Input
                        id='amount-range'
                        placeholder='Min'
                        type='number'
                        value={String(
                          filterValues[filter.range?.min ?? ''] ?? '',
                        )}
                        onChange={(e) =>
                          updateLocalFilter(
                            filter.range?.min ?? '',
                            e.target.value === ''
                              ? undefined
                              : Number(e.target.value),
                          )
                        }
                      />
                      <span className='-mx-2 text-sm'>-</span>
                      <Input
                        placeholder='Max'
                        type='number'
                        value={String(
                          filterValues[filter.range?.max ?? ''] ?? '',
                        )}
                        onChange={(e) =>
                          updateLocalFilter(
                            filter.range?.max ?? '',
                            e.target.value === ''
                              ? undefined
                              : Number(e.target.value),
                          )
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
                        updateLocalFilter(filter.id, checked)
                      }
                    />
                  </Field>
                );
              }
              default:
                return null;
            }
          })}
          <div className='flex gap-2 mt-2 w-full justify-end'>
            <Button
              type='button'
              variant='ghost'
              onClick={handleResetFilters}
              className=''
            >
              Clear Filters
            </Button>
            <Button type='button' onClick={handleApplyFilters} className=''>
              Apply Filters
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default Filter;
