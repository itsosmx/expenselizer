import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Elysia, t } from 'elysia';
import { startOfDay, endOfDay, startOfMonth, endOfMonth, subMonths, eachDayOfInterval, format } from 'date-fns';
import { isFeatureUsageExceeded } from '@/lib/pricing';
import { isActiveSubscription } from '@/lib/services/payment.service';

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

  .get("/overview", async ({ query, userId, status, user }) => {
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
      const categoryMap = new Map<string, { name: string; arabicName?: string; value: number }>();
      expenses.forEach((expense) => {
        const key = expense.category?.id || 'Uncategorized';
        const categoryName = user.locale === 'ar' ? expense.category?.arabicName || expense.category?.name || 'غير مصنف' : expense.category?.name || 'Uncategorized';
        const existing = categoryMap.get(key) || { name: categoryName, value: 0 };
        categoryMap.set(key, {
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
        category: user.locale === 'ar' ? expense.category?.arabicName || expense.category?.name || 'غير مصنف' : expense.category?.name || 'Uncategorized',
        categoryId: expense.categoryId,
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

  .get("/analytics", async ({ query, userId, status, user }) => {
    try {
      const from = query.from ? new Date(query.from) : startOfMonth(subMonths(new Date(), 2));
      const to = query.to ? new Date(query.to) : endOfMonth(new Date());

      // Get all transactions for the selected period
      const allTransactions = await prisma.expense.findMany({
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
      });

      const expenses = allTransactions.filter(t => t.type === 'expense');
      const incomes = allTransactions.filter(t => t.type === 'income');

      // Get previous month's data for comparison
      const currentMonth = new Date();
      const lastMonth = subMonths(currentMonth, 1);

      const currentMonthTransactions = await prisma.expense.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfMonth(currentMonth),
            lte: endOfMonth(currentMonth),
          },
        },
      });

      const lastMonthTransactions = await prisma.expense.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfMonth(lastMonth),
            lte: endOfMonth(lastMonth),
          },
        },
      });

      const currentMonthExpenses = currentMonthTransactions.filter(t => t.type === 'expense');
      const lastMonthExpenses = lastMonthTransactions.filter(t => t.type === 'expense');
      const currentMonthIncomes = currentMonthTransactions.filter(t => t.type === 'income');
      const lastMonthIncomes = lastMonthTransactions.filter(t => t.type === 'income');

      // Calculate metrics
      const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0);
      const totalTransactions = allTransactions.length;
      const expenseTransactions = expenses.length;
      const incomeTransactions = incomes.length;

      const currentMonthTotal = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const lastMonthTotal = lastMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const currentMonthIncomeTotal = currentMonthIncomes.reduce((sum, inc) => sum + inc.amount, 0);
      const lastMonthIncomeTotal = lastMonthIncomes.reduce((sum, inc) => sum + inc.amount, 0);

      const monthOverMonthChange = lastMonthTotal > 0
        ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
        : 0;
      const incomeMonthOverMonthChange = lastMonthIncomeTotal > 0
        ? ((currentMonthIncomeTotal - lastMonthIncomeTotal) / lastMonthIncomeTotal) * 100
        : 0;

      const daysDiff = Math.max(1, Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)));
      const averageDaily = totalSpending / daysDiff;
      const averageTransaction = expenseTransactions > 0 ? totalSpending / expenseTransactions : 0;
      const netBalance = totalIncome - totalSpending;

      // Category distribution
      const categoryMap = new Map<string, { name: string; value: number }>();
      expenses.forEach((expense) => {
        const categoryName = user.locale === 'ar' ? expense.category?.arabicName || expense.category?.name || 'غير مصنف' : expense.category?.name || 'Uncategorized';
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

      // Daily spending and income
      const dailyMap = new Map<string, { expense: number; income: number; expenseCount: number; incomeCount: number }>();
      const allDays = eachDayOfInterval({ start: from, end: to });

      allDays.forEach((day) => {
        dailyMap.set(format(day, 'yyyy-MM-dd'), { expense: 0, income: 0, expenseCount: 0, incomeCount: 0 });
      });

      expenses.forEach((expense) => {
        const dateKey = format(expense.createdAt, 'yyyy-MM-dd');
        const existing = dailyMap.get(dateKey) || { expense: 0, income: 0, expenseCount: 0, incomeCount: 0 };
        dailyMap.set(dateKey, {
          ...existing,
          expense: existing.expense + expense.amount,
          expenseCount: existing.expenseCount + 1,
        });
      });

      incomes.forEach((income) => {
        const dateKey = format(income.createdAt, 'yyyy-MM-dd');
        const existing = dailyMap.get(dateKey) || { expense: 0, income: 0, expenseCount: 0, incomeCount: 0 };
        dailyMap.set(dateKey, {
          ...existing,
          income: existing.income + income.amount,
          incomeCount: existing.incomeCount + 1,
        });
      });

      const dailyData = Array.from(dailyMap.entries())
        .map(([date, data]) => ({
          date,
          expense: Math.round(data.expense * 100) / 100,
          income: Math.round(data.income * 100) / 100,
          net: Math.round((data.income - data.expense) * 100) / 100,
          expenseCount: data.expenseCount,
          incomeCount: data.incomeCount,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      // Backward compatibility
      const dailySpending = dailyData.map(d => ({
        date: d.date,
        amount: d.expense,
        count: d.expenseCount,
      }));

      // Top categories
      const topCategories = categoryDistribution.slice(0, 10);

      // Category trends (compare current vs previous period)
      const periodLength = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
      const previousFrom = new Date(from.getTime() - periodLength * 24 * 60 * 60 * 1000);
      const previousTo = from;

      const previousPeriodExpenses = await prisma.expense.findMany({
        where: {
          userId,
          type: 'expense',
          createdAt: {
            gte: startOfDay(previousFrom),
            lte: endOfDay(previousTo),
          },
        },
        include: {
          category: true,
        },
      });

      const previousCategoryMap = new Map<string, number>();
      previousPeriodExpenses.forEach((expense) => {
        const categoryName = user.locale === 'ar' ? expense.category?.arabicName || expense.category?.name || 'غير مصنف' : expense.category?.name || 'Uncategorized';
        previousCategoryMap.set(
          categoryName,
          (previousCategoryMap.get(categoryName) || 0) + expense.amount
        );
      });

      const categoryTrends = Array.from(categoryMap.entries()).map(([name, data]) => {
        const previousValue = previousCategoryMap.get(name) || 0;
        const change = previousValue > 0
          ? ((data.value - previousValue) / previousValue) * 100
          : 0;
        return {
          name,
          current: data.value,
          previous: previousValue,
          change,
          percentage: totalSpending > 0 ? (data.value / totalSpending) * 100 : 0,
        };
      }).sort((a, b) => b.current - a.current);

      return {
        success: true,
        data: {
          summary: {
            totalSpending,
            totalIncome,
            netBalance,
            totalTransactions,
            expenseTransactions,
            incomeTransactions,
            currentMonthTotal,
            lastMonthTotal,
            currentMonthIncomeTotal,
            lastMonthIncomeTotal,
            monthOverMonthChange,
            incomeMonthOverMonthChange,
            averageDaily,
            averageTransaction,
            dateRange: {
              from: from.toISOString(),
              to: to.toISOString(),
            },
          },
          categoryDistribution,
          dailySpending,
          dailyData,
          topCategories,
          categoryTrends,
        },
      };
    } catch (error) {
      console.error("Error fetching analytics data:", error);
      return status(500, {
        success: false,
        error: 'Failed to fetch analytics data',
      });
    }
  }, {
    auth: true,
    query: t.Object({
      from: t.Optional(t.String()),
      to: t.Optional(t.String()),
    }),
  })

  .get("/transactions", async ({ query, userId, user, status }) => {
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
        category: user.locale === 'ar' ? expense.category?.arabicName || expense.category?.name || 'غير مصنف' : expense.category?.name || 'Uncategorized',
        categoryId: expense.categoryId,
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

  .post("/create", async ({ body, userId, status, user }) => {
    try {
      const { amount, description, categoryId, type, createdAt } = body;

      const active = await isActiveSubscription(userId);

      if (!active) {
        return status(403, {
          success: false,
          error: 'You must have an active subscription to log expenses.',
        });
      }

      // Validate required fields
      if (!amount || amount <= 0) {
        return status(400, {
          success: false,
          error: 'Amount must be greater than 0',
        });
      }


      const expenses = await prisma.expense.count({ where: { userId } });


      if (isFeatureUsageExceeded(user.paymentProductId!, "expense_limit", expenses)) {
        return status(403, {
          success: false,
          error: 'Expense limit exceeded for your current plan. Please upgrade to log more expenses.',
        })
      }


      // Create the expense
      const expense = await prisma.expense.create({
        data: {
          userId,
          amount,
          description: description || null,
          categoryId: categoryId && categoryId !== 'none' ? categoryId : null,
          type: type || 'expense',
          createdAt: createdAt ? new Date(createdAt) : new Date(),
          source: 'dashboard',
        },
      });

      return {
        success: true,
        data: expense,
      };
    } catch (error) {
      console.error("Error creating expense:", error);
      return status(500, {
        success: false,
        error: 'Failed to create expense',
      });
    }
  }, {
    auth: true,
    body: t.Object({
      amount: t.Number(),
      description: t.Optional(t.String()),
      categoryId: t.Optional(t.String()),
      type: t.Optional(t.String()),
      createdAt: t.Optional(t.String()),
    }),
  })

  .get("/categories", async ({ userId, status, user }) => {
    try {
      const categories = await prisma.category.findMany({
        where: {
          userId,
        },
        orderBy: {
          name: 'asc',
        },
      });

      const locale = user.locale || 'en';

      return {
        success: true,
        data: categories.map((cat) => ({
          id: cat.id,
          name: locale === 'ar' && cat.arabicName ? cat.arabicName : cat.name,
        })),
      };
    } catch (error) {
      console.error("Error fetching categories:", error);
      return status(500, {
        success: false,
        error: 'Failed to fetch categories',
      });
    }
  }, {
    auth: true,
  })

  .post("/categories", async ({ body, userId, status }) => {
    try {
      const name = body.name.trim();

      if (!name) {
        return status(400, {
          success: false,
          error: 'Category name is required',
        });
      }

      const existing = await prisma.category.findFirst({
        where: {
          userId,
          name: {
            equals: name,
            mode: 'insensitive',
          },
        },
      });

      if (existing) {
        return status(409, {
          success: false,
          error: 'Category with this name already exists',
        });
      }

      const category = await prisma.category.create({
        data: {
          name,
          userId,
        },
      });

      return {
        success: true,
        data: {
          id: category.id,
          name: category.name,
        },
      };
    } catch (error) {
      console.error("Error creating category:", error);
      return status(500, {
        success: false,
        error: 'Failed to create category',
      });
    }
  }, {
    auth: true,
    body: t.Object({
      name: t.String({ minLength: 1, maxLength: 50 }),
    }),
  })

  .delete("/categories/:categoryId", async ({ params, userId, status }) => {
    try {
      const deleted = await prisma.category.deleteMany({
        where: {
          id: params.categoryId,
          userId,
        },
      });

      if (!deleted.count) {
        return status(404, {
          success: false,
          error: 'Category not found',
        });
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error("Error deleting category:", error);
      return status(500, {
        success: false,
        error: 'Failed to delete category',
      });
    }
  }, {
    auth: true,
    params: t.Object({
      categoryId: t.String(),
    }),
  })

  .patch("/categories/:categoryId", async ({ params, body, userId, status }) => {
    try {
      const name = body.name.trim();

      if (!name) {
        return status(400, {
          success: false,
          error: 'Category name is required',
        });
      }

      const category = await prisma.category.findFirst({
        where: { id: params.categoryId, userId },
      });

      if (!category) {
        return status(404, {
          success: false,
          error: 'Category not found',
        });
      }

      const existing = await prisma.category.findFirst({
        where: {
          userId,
          name: {
            equals: name,
            mode: 'insensitive',
          },
          NOT: { id: params.categoryId },
        },
      });

      if (existing) {
        return status(409, {
          success: false,
          error: 'Another category with this name already exists',
        });
      }

      const updated = await prisma.category.update({
        where: { id: params.categoryId },
        data: { name },
      });

      return {
        success: true,
        data: {
          id: updated.id,
          name: updated.name,
        },
      };
    } catch (error) {
      console.error("Error updating category:", error);
      return status(500, {
        success: false,
        error: 'Failed to update category',
      });
    }
  }, {
    auth: true,
    params: t.Object({
      categoryId: t.String(),
    }),
    body: t.Object({
      name: t.String({ minLength: 1, maxLength: 50 }),
    }),
  })

  .delete("/:expenseId", async ({ params, userId, status }) => {
    try {
      const deleted = await prisma.expense.deleteMany({
        where: {
          id: params.expenseId,
          userId,
        },
      });

      if (!deleted.count) {
        return status(404, {
          success: false,
          error: 'Transaction not found',
        });
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error("Error deleting transaction:", error);
      return status(500, {
        success: false,
        error: 'Failed to delete transaction',
      });
    }
  }, {
    auth: true,
    params: t.Object({
      expenseId: t.String(),
    }),
  })

  .patch("/:expenseId", async ({ params, body, userId, status }) => {
    try {
      const { amount, description, categoryId, type, createdAt } = body;

      if (
        amount === undefined &&
        description === undefined &&
        categoryId === undefined &&
        type === undefined &&
        createdAt === undefined
      ) {
        return status(400, {
          success: false,
          error: 'No fields to update',
        });
      }

      const existing = await prisma.expense.findFirst({
        where: {
          id: params.expenseId,
          userId,
        },
      });

      if (!existing) {
        return status(404, {
          success: false,
          error: 'Transaction not found',
        });
      }

      const updated = await prisma.expense.update({
        where: { id: params.expenseId },
        data: {
          ...(amount !== undefined ? { amount } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(categoryId !== undefined ? { categoryId: categoryId || null } : {}),
          ...(type !== undefined ? { type } : {}),
          ...(createdAt !== undefined ? { createdAt: new Date(createdAt) } : {}),
        },
      });

      return {
        success: true,
        data: {
          id: updated.id,
          amount: updated.amount,
          description: updated.description,
          categoryId: updated.categoryId,
          type: updated.type,
          createdAt: updated.createdAt,
        },
      };
    } catch (error) {
      console.error("Error updating transaction:", error);
      return status(500, {
        success: false,
        error: 'Failed to update transaction',
      });
    }
  }, {
    auth: true,
    params: t.Object({
      expenseId: t.String(),
    }),
    body: t.Object({
      amount: t.Optional(t.Number({ minimum: 0.01 })),
      description: t.Optional(t.String()),
      categoryId: t.Optional(t.Nullable(t.String())),
      type: t.Optional(t.String()),
      createdAt: t.Optional(t.String()),
    }),
  })