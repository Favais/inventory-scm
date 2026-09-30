'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

export type ProductFilters = {
  search?: string;
  businessSearch?: string;
  categoryId?: string;
  page: number;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
};

export function useProductFilters() {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');

  // 2. Build filters from URL (source of truth)
  const filters: ProductFilters = useMemo(() => {
    return {
      search: searchParams.get('search') || undefined,
      // businessSearch: searchParams.get('businessSearch') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      page: Number(
        searchParams.get('page') === null ? 1 : searchParams.get('page'),
      ),
      isActive: searchParams.get('isActive')
        ? searchParams.get('isActive') === 'true'
        : undefined,
      minPrice: searchParams.get('minPrice')
        ? Number(searchParams.get('minPrice'))
        : undefined,
      maxPrice: searchParams.get('maxPrice')
        ? Number(searchParams.get('maxPrice'))
        : undefined,
    };
  }, [searchParams]);

  // 3. URL updater (single function for everything)
  const updateFilters = useCallback(
    (newValues: Partial<ProductFilters>) => {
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

      // reset page when filters change
      //   if (!newValues.page) {
      //     params.set('page', '1');
      //   }

      replace(`${pathname}?${params.toString()}`);
    },
    [pathname, replace],
  );

  const resetFilters = useCallback(() => {
    const params = new URLSearchParams();

    params.set('page', '1');

    replace(`${pathname}?${params.toString()}`);

    setSearch('');
  }, [pathname, replace]);

  // 4. Debounced search sync
  useEffect(() => {
    const t = setTimeout(() => {
      updateFilters({ search });
    }, 400);
    return () => clearTimeout(t);
  }, [search, updateFilters, filters.search]);

  return {
    filters,
    search,
    setSearch,
    updateFilters,
    resetFilters,
  };
}

export function useProductSorting({
  sorting,
}: {
  sorting: { id: string; desc: boolean }[];
}) {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  console.log(sorting);

  const sort = sorting[0];

  const params = useMemo(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (sort) {
      searchParams.set('sortBy', sort.id);
      searchParams.set('sortOrder', sort.desc ? 'desc' : 'asc');
    }
    return searchParams;
  }, [sort]);

  useEffect(() => {
    const query = params.toString();
    replace(query ? `${pathname}?${query}` : pathname);
  }, [params, replace, pathname]);

  return params;
}
