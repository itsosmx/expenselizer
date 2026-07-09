import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { IChartsResponse } from '@/types/charts.type';
import { ICreateExpenseProps, IExpenseResponse, IUpdateExpenseProps } from '@/types/expense.type';
import { fetcher } from '.';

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

      const response = await fetch(`/api/v1/expenses/overview?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch expense overview');
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

interface AnalyticsSummary {
  totalSpending: number;
  totalIncome: number;
  netBalance: number;
  totalTransactions: number;
  expenseTransactions: number;
  incomeTransactions: number;
  currentMonthTotal: number;
  lastMonthTotal: number;
  currentMonthIncomeTotal: number;
  lastMonthIncomeTotal: number;
  monthOverMonthChange: number;
  incomeMonthOverMonthChange: number;
  averageDaily: number;
  averageTransaction: number;
  dateRange: {
    from: string;
    to: string;
  };
}

interface CategoryTrend {
  name: string;
  current: number;
  previous: number;
  change: number;
  percentage: number;
}

interface CategoryDistribution {
  name: string;
  value: number;
  percentage: number;
}

interface DailySpending {
  date: string;
  amount: number;
  count: number;
}

interface DailyData {
  date: string;
  expense: number;
  income: number;
  net: number;
  expenseCount: number;
  incomeCount: number;
}

interface AnalyticsResponse {
  success: boolean;
  data?: {
    summary: AnalyticsSummary;
    categoryDistribution: CategoryDistribution[];
    dailySpending: DailySpending[];
    dailyData: DailyData[];
    topCategories: CategoryDistribution[];
    categoryTrends: CategoryTrend[];
  };
  error?: string;
}

export function useExpenseAnalytics({ from, to }: UseExpenseOverviewParams) {
  return useQuery<AnalyticsResponse>({
    queryKey: ['expense-analytics', from?.toISOString(), to?.toISOString()],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.append('from', from.toISOString());
      if (to) params.append('to', to.toISOString());

      const response = await fetch(`/api/v1/expenses/analytics?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch expense analytics');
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
  categoryId?: string | null;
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

interface DeleteTransactionResponse {
  success: boolean;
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

      const response = await fetch(`/api/v1/expenses/transactions?${searchParams.toString()}`);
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

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation<DeleteTransactionResponse, Error, string>({
    mutationFn: async (expenseId) => {
      const response = await fetch(`/api/v1/expenses/${expenseId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || 'Failed to delete transaction');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['expense-overview'] });
    },
  });
}

interface UpdateTransactionResponse {
  success: boolean;
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation<UpdateTransactionResponse, Error, { id: string; data: IUpdateExpenseProps }>({
    mutationFn: async ({ id, data }) => {
      const payload = {
        ...data,
        createdAt: data.createdAt ? data.createdAt.toISOString() : undefined,
      };

      const response = await fetch(`/api/v1/expenses/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to update transaction');
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['expense-overview'] });
    },
  });
}


export function useCreateTransaction() {
  return useMutation({
    mutationKey: ['create-transaction'],
    mutationFn: async (data: ICreateExpenseProps) => {
      const response = await fetcher<IExpenseResponse>("/api/v1/expenses/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      return response;
    }
  })
}