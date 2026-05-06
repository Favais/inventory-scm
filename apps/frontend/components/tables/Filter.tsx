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
import { useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { Field, FieldLabel } from '../ui/field';
import { Calendar } from '../ui/calendar';
import { FilterConfig } from '@/types/filter.types';
import { Slider } from '../ui/slider';
import { useProductFilters } from '@/hooks/useProductFilters';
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

  console.log(filters);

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
            const column = table.getColumn(filter.id);

            if (!column) return null;

            const value = column.getFilterValue();

            switch (filter.type) {
              case 'select':
                return (
                  <Field className='' key={filter.id}>
                    <FieldLabel className=''>{filter.label}</FieldLabel>
                    <div>
                      <Select
                        value={value ?? 'All'}
                        onValueChange={(value) =>
                          updateFilters({
                            [filter.id]: value === 'All' ? undefined : value,
                          })
                        }
                      >
                        <SelectTrigger className='w-full max-w-48'>
                          <SelectValue placeholder={filter.label} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>{filter.label}</SelectLabel>
                            {filter.options?.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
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
                      value={value}
                      min={0}
                      max={1000000}
                      step={100}
                      onValueChange={(newValue) =>
                        column.setFilterValue(newValue)
                      }
                    />
                    <div className='flex items-center gap-2'>
                      <Input
                        id='amount-range'
                        placeholder='Min'
                        type='number'
                        value={value?.[0] ?? ''}
                        onChange={(e) =>
                          column.setFilterValue([
                            e.target.value ? Number(e.target.value) : undefined,
                            value?.[1],
                          ])
                        }
                      />
                      <span className='-mx-2 text-sm'>to</span>
                      <Input
                        placeholder='Max'
                        type='number'
                        value={value?.[1] ?? ''}
                        onChange={(e) =>
                          column.setFilterValue([
                            value?.[0],
                            e.target.value ? Number(e.target.value) : undefined,
                          ])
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
                      checked={filters[filter.id] ?? false}
                      onCheckedChange={(checked) =>
                        updateFilters({
                          [filter.id]: checked,
                        })
                      }
                    />
                  </Field>
                );
              }
              default:
                return null;
            }
          })}
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default Filter;
