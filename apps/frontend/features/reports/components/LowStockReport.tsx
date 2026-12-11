import React from 'react';
import Filters, { FiltersProps } from './Filters';

const LowStockReport = ({
  searchParams,
  updateParam,
  warehouses,
  categories,
}: FiltersProps) => {
  return (
    <div>
      <Filters
        searchParams={searchParams}
        updateParam={updateParam}
        warehouses={warehouses}
        categories={categories}
      />
    </div>
  );
};

export default LowStockReport;
