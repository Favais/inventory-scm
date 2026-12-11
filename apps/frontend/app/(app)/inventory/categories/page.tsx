'use client';
import AddCategory from '@/features/categories/components/AddCategory';
import CategoriesCard from '@/features/categories/components/CategoriesCard';
import { Card } from '@/components/ui/card';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { Plus } from 'lucide-react';
import React from 'react';

const CategoriesPage = () => {
  const { data: categories, isLoading, error } = useCategories();
  return (
    <div className='p-4'>
      <div className=''>
        <h1 className='text-2xl font-semibold mb-4'>Categories</h1>
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-center'>
        {categories?.map((category) => (
          <CategoriesCard key={category.id} category={category} />
        ))}
        <AddCategory />
      </div>
    </div>
  );
};

export default CategoriesPage;
