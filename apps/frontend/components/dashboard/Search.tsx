'use client';
import { Button } from '../ui/button';
import { SearchIcon } from 'lucide-react';
import { Input } from '../ui/input';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useProductFilters } from '@/features/products/hooks/useProductFilters';
import { useSearchParams } from 'next/navigation';

const Search = ({
  search,
  setSearch,
  placeholder,
}: {
  search: string;
  setSearch: (search: string) => void;
  placeholder?: string;
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchParams = useSearchParams();
  const { updateFilters } = useProductFilters();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      inputRef.current?.focus();
    }
  }, [isSearchOpen]);

  return (
    <div className='flex items-center'>
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'transition-opacity duration-300 ',
          isSearchOpen ? 'opacity-100 w-60 bg-white' : 'opacity-0 w-0 p-0',
        )}
      />
      <Button
        onClick={() => setIsSearchOpen(!isSearchOpen)}
        variant='ghost'
        className=''
      >
        <SearchIcon />
      </Button>
    </div>
  );
};

export default Search;
