import { ProductFilters } from '@/features/products/hooks/useProductFilters';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

export type inventoryFilters = {
  search?: string;
  warehouseId?: string;
  page: number;
  status?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  minPrice?: number;
  maxPrice?: number;
};

export const useInventoryFilters = () => {
  const { replace } = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [search, setSearch] = useState(searchParams.get('search') || '');

  // 2. Build filters from URL (source of truth)
  const filters: inventoryFilters = useMemo(() => {
    return {
      search: searchParams.get('search') || undefined,
      warehouseId: searchParams.get('warehouseId'),
      page: Number(
        searchParams.get('page') === null ? 1 : searchParams.get('page'),
      ),
      status: searchParams.get('status') || undefined,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (newValues: Partial<inventoryFilters>) => {
      const params = new URLSearchParams(window.location.search);

      Object.entries(newValues).forEach(([key, value]) => {
        if (
          value === undefined ||
          value === null ||
          value === '' ||
          value === 'all'
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      replace(`${pathname}?${params.toString()}`);
    },
    [pathname, replace],
  );

  return {
    filters,
    updateFilters,
  };
};
