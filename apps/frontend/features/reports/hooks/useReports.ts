import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export type ReportType = 'inventory-valuation' | 'stock-movement' | 'low-stock';

export const useReport = (type: ReportType, searchParams: string) => {
  return useQuery({
    queryKey: ['report', type, searchParams],
    queryFn: async () => {
      const response = await api.get(`/reports/${type}?${searchParams}`);
      return response.data;
    },
  });
};

export const downloadReport = async (
  type: ReportType,
  format: 'csv' | 'pdf',
  searchParams: string,
) => {
  const response = await api.get(`/reports/export?type=${type}&format=${format}&${searchParams}`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${type}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
