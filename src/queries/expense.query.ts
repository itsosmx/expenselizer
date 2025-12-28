import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { IChartsResponse } from '@/types/charts.type';

interface UseExpenseOverviewParams {
  from?: Date;
  to?: Date;
}

export function useExpenseOverview({ from, to }: UseExpenseOverviewParams) {
  return useQuery<IChartsResponse>({
    queryKey: ['expense-overview', from?.toISOString(), to?.toISOString()],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.append('from', from.toISOString());
      if (to) params.append('to', to.toISOString());

      const response = await fetch(`/api/expenses/overview?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch expense overview');
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

interface Transaction {
  id: string;
  amount: number;
  description: string | null;
  category: string;
  categoryColor: string | null;
  createdAt: string;
  source: string;
  type: string;
}

interface TransactionsResponse {
  success: boolean;
  data: {
    transactions: Transaction[];
    hasMore: boolean;
    total: number;
  };
}

interface UseInfiniteTransactionsParams {
  search?: string;
  from?: Date;
  to?: Date;
}

export function useInfiniteTransactions(params?: UseInfiniteTransactionsParams) {
  return useInfiniteQuery<TransactionsResponse>({
    queryKey: ['transactions', params?.search, params?.from?.toISOString(), params?.to?.toISOString()],
    queryFn: async ({ pageParam = 0 }) => {
      const searchParams = new URLSearchParams();
      searchParams.append('offset', String(pageParam));
      searchParams.append('limit', '20');
      if (params?.search) searchParams.append('search', params.search);
      if (params?.from) searchParams.append('from', params.from.toISOString());
      if (params?.to) searchParams.append('to', params.to.toISOString());

      const response = await fetch(`/api/expenses/transactions?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      return response.json();
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.data.hasMore) return undefined;
      return allPages.reduce((acc, page) => acc + page.data.transactions.length, 0);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
