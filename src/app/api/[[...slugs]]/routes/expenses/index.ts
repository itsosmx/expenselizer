import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Elysia, t } from 'elysia';
import { startOfDay, endOfDay, startOfMonth, endOfMonth, subMonths, eachDayOfInterval, format } from 'date-fns';

export const ExpensesRoutes = new Elysia({ prefix: "/expenses" })
  .macro({
    auth: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers });
        if (!session?.user) return status(401);
        return {
          user: session.user,
          session: session.session,
          userId: session.user.id
        }
      }
    }
  })

  .get("/overview", async ({ query, userId, status }) => {
    try {
      const from = query.from ? new Date(query.from) : startOfMonth(new Date());
      const to = query.to ? new Date(query.to) : endOfMonth(new Date());

      // Get expenses for the selected period
      const expenses = await prisma.expense.findMany({
        where: {
          userId,
          type: 'expense',
          createdAt: {
            gte: startOfDay(from),
            lte: endOfDay(to),
          },
        },
        include: {
          category: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Get previous period expenses for comparison
      const previousPeriodStart = subMonths(from, 1);
      const previousPeriodEnd = subMonths(to, 1);

      const previousExpenses = await prisma.expense.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfDay(previousPeriodStart),
            lte: endOfDay(previousPeriodEnd),
          },
        },
      });

      // Calculate overview stats
      const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const totalTransactions = expenses.length;
      const previousTotal = previousExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const monthOverMonthChange = previousTotal > 0
        ? ((totalSpending - previousTotal) / previousTotal) * 100
        : 0;

      const daysDiff = Math.max(1, Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)));
      const averageDaily = totalSpending / daysDiff;
      const averageTransaction = totalTransactions > 0 ? totalSpending / totalTransactions : 0;

      // Category distribution
      const categoryMap = new Map<string, { name: string; value: number }>();
      expenses.forEach((expense) => {
        const categoryName = expense.category?.name || 'Uncategorized';
        const existing = categoryMap.get(categoryName) || { name: categoryName, value: 0 };
        categoryMap.set(categoryName, {
          name: categoryName,
          value: existing.value + expense.amount,
        });
      });

      const categoryDistribution = Array.from(categoryMap.values())
        .map((cat) => ({
          ...cat,
          percentage: totalSpending > 0 ? (cat.value / totalSpending) * 100 : 0,
        }))
        .sort((a, b) => b.value - a.value);

      // Daily spending
      const dailyMap = new Map<string, { amount: number; count: number }>();
      const allDays = eachDayOfInterval({ start: from, end: to });

      allDays.forEach((day) => {
        dailyMap.set(format(day, 'yyyy-MM-dd'), { amount: 0, count: 0 });
      });

      expenses.forEach((expense) => {
        const dateKey = format(expense.createdAt, 'yyyy-MM-dd');
        const existing = dailyMap.get(dateKey) || { amount: 0, count: 0 };
        dailyMap.set(dateKey, {
          amount: existing.amount + expense.amount,
          count: existing.count + 1,
        });
      });

      const dailySpending = Array.from(dailyMap.entries())
        .map(([date, data]) => ({
          date,
          amount: data.amount,
          count: data.count,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const transactions = await prisma.expense.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfDay(from),
            lte: endOfDay(to),
          },
        },
        include: {
          category: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      });

      // Recent transactions (last 10)
      const recentTransactions = transactions.map((expense) => ({
        id: expense.id,
        amount: expense.amount,
        description: expense.description,
        category: expense.category?.name || 'Uncategorized',
        createdAt: expense.createdAt.toISOString(),
        source: expense.source,
        type: expense.type,
      }));

      // Top categories (top 5)
      const topCategories = categoryDistribution.slice(0, 5);

      return {
        success: true,
        data: {
          overview: {
            totalSpending,
            totalTransactions,
            currentMonthTotal: totalSpending,
            lastMonthTotal: previousTotal,
            monthOverMonthChange,
            averageDaily,
            averageTransaction,
          },
          categoryDistribution,
          dailySpending,
          topCategories,
          recentTransactions,
        },
      };
    } catch (error) {
      console.error("Error fetching expense overview data:", error);
      return status(500, {
        success: false,
        error: 'Failed to fetch expense overview',
      });
    }
  }, {
    auth: true,
    query: t.Object({
      from: t.Optional(t.String()),
      to: t.Optional(t.String()),
    }),
  })

  .get("/transactions", async ({ query, userId, status }) => {
    try {
      const limit = query.limit || 20;
      const offset = query.offset || 0;
      const search = query.search;
      const from = query.from ? new Date(query.from) : undefined;
      const to = query.to ? new Date(query.to) : undefined;

      const whereClause: any = {
        userId,
        ...(search && {
          OR: [
            {
              description: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              category: {
                name: {
                  contains: search,
                  mode: 'insensitive',
                },
              },
            },
          ],
        }),
        ...(from && to && {
          createdAt: {
            gte: startOfDay(from),
            lte: endOfDay(to),
          },
        }),
      };

      const [expenses, total] = await Promise.all([
        prisma.expense.findMany({
          where: whereClause,
          include: {
            category: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          skip: offset,
          take: limit,
        }),
        prisma.expense.count({
          where: whereClause,
        }),
      ]);

      const hasMore = offset + expenses.length < total;

      const transactions = expenses.map((expense) => ({
        id: expense.id,
        amount: expense.amount,
        description: expense.description,
        category: expense.category?.name || 'Uncategorized',
        createdAt: expense.createdAt.toISOString(),
        source: expense.source,
        type: expense.type,
      }));

      return {
        success: true,
        data: {
          transactions,
          hasMore,
          total,
        },
      };
    } catch (error) {
      console.error("Error fetching transactions:", error);
      return status(500, {
        success: false,
        error: 'Failed to fetch transactions',
      });
    }
  }, {
    auth: true,
    query: t.Object({
      offset: t.Optional(t.Number()),
      limit: t.Optional(t.Number()),
      search: t.Optional(t.String()),
      from: t.Optional(t.String()),
      to: t.Optional(t.String()),
    }),
  })