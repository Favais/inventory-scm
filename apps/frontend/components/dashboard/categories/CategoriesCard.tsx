import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCategoryColor } from '@/lib/utils/categoryColors';

const CategoriesCard = ({ category }) => {
  return (
    <Card className='relative overflow-hidden bg-white text-black rounded-b-none h-full'>
      <CardHeader>
        <CardTitle>{category.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{category.description}</p>
      </CardContent>
      <div
        className={`absolute bottom-0 left-0 w-full h-1 ${getCategoryColor(category.name)}`}
      ></div>
    </Card>
  );
};

export default CategoriesCard;
