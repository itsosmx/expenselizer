import { useQuery } from '@tanstack/react-query';
import { IChartsResponse } from '@/types/charts.type';

interface UseExpenseChartsParams {
  startDate?: Date;
  endDate?: Date;
}

export const useExpenseCharts = (params?: UseExpenseChartsParams) => {
  return useQuery<IChartsResponse>({
    queryKey: ['expense-charts', params?.startDate?.toISOString(), params?.endDate?.toISOString()],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (params?.startDate) {
        searchParams.append('startDate', params.startDate.toISOString());
      }
      if (params?.endDate) {
        searchParams.append('endDate', params.endDate.toISOString());
      }

      const url = `/api/expenses/charts${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch chart data');
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
