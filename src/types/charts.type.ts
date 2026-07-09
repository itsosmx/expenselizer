import { z } from 'zod';

export const ZCategoryDistribution = z.object({
  name: z.string(),
  value: z.number(),
  percentage: z.number()
});

export const ZDailySpending = z.object({
  date: z.string(),
  amount: z.number(),
  count: z.number()
});

export const ZWeeklySpending = z.object({
  week: z.string(),
  amount: z.number(),
  count: z.number()
});

export const ZMonthlySpending = z.object({
  month: z.string(),
  amount: z.number(),
  count: z.number()
});

export const ZOverview = z.object({
  totalSpending: z.number(),
  totalTransactions: z.number(),
  currentMonthTotal: z.number(),
  lastMonthTotal: z.number(),
  monthOverMonthChange: z.number(),
  averageDaily: z.number(),
  averageTransaction: z.number()
});

export const ZRecentTransaction = z.object({
  id: z.string(),
  amount: z.number(),
  description: z.string().nullable(),
  category: z.string(),
  categoryId: z.string().nullable().optional(),
  createdAt: z.string(),
  source: z.string().nullable(),
  type: z.string(),
});

export const ZChartData = z.object({
  overview: ZOverview,
  categoryDistribution: z.array(ZCategoryDistribution),
  dailySpending: z.array(ZDailySpending),
  topCategories: z.array(ZCategoryDistribution),
  recentTransactions: z.array(ZRecentTransaction),
});

export const ZChartsResponse = z.object({
  success: z.boolean(),
  data: ZChartData.optional(),
  error: z.string().optional()
});


export type ICategoryDistribution = z.infer<typeof ZCategoryDistribution>;
export type IDailySpending = z.infer<typeof ZDailySpending>;
export type IWeeklySpending = z.infer<typeof ZWeeklySpending>;
export type IMonthlySpending = z.infer<typeof ZMonthlySpending>;
export type IOverview = z.infer<typeof ZOverview>;
export type IChartData = z.infer<typeof ZChartData>;
export type IChartsResponse = z.infer<typeof ZChartsResponse>;
