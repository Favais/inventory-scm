'use client';
import { Button } from '../ui/button';
import { SearchIcon } from 'lucide-react';
import { Input } from '../ui/input';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const Search = ({
  SearchValue,
  onSearchChange,
  placeholder,
}: {
  SearchValue: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      inputRef.current?.focus();
    }
  }, [isSearchOpen]);
  return (
    <div className='flex items-center'>
      <Input
        value={SearchValue}
        onChange={(e) => onSearchChange(e.target.value)}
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
