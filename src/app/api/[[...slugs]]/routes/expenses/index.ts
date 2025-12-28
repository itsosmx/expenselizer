import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Elysia } from 'elysia';
import { startOfMonth, endOfMonth, subMonths, format, startOfWeek, endOfWeek, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, subDays } from 'date-fns';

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

  .get("/charts", async (context) => {
    try {
      const userId = context.userId;
      
      // Get date range from query params
      const url = new URL(context.request.url);
      const startDateParam = url.searchParams.get('startDate');
      const endDateParam = url.searchParams.get('endDate');
      
      // Default to last 6 months if no dates provided
      const endDate = endDateParam ? new Date(endDateParam) : new Date();
      const startDate = startDateParam ? new Date(startDateParam) : subMonths(endDate, 6);
      
      const expenses = await prisma.expense.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          category: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      // Calculate total spending
      const totalSpending = expenses.reduce((sum, expense) => sum + expense.amount, 0);

      // Group by category for pie chart
      const categoryData = expenses.reduce((acc: Record<string, number>, expense) => {
        const categoryName = expense.category?.name || 'Uncategorized';
        acc[categoryName] = (acc[categoryName] || 0) + expense.amount;
        return acc;
      }, {});

      const categoryChartData = Object.entries(categoryData).map(([name, value]) => ({
        name,
        value: Number(value.toFixed(2)),
        percentage: Number(((value / totalSpending) * 100).toFixed(1))
      })).sort((a, b) => b.value - a.value);

      // Daily spending within selected range (limit to 90 days for performance)
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const dailyStartDate = daysDiff > 90 ? subDays(endDate, 90) : startDate;
      const dailyIntervals = eachDayOfInterval({ start: dailyStartDate, end: endDate });
      
      const dailyExpenses = expenses.filter(e => e.createdAt >= dailyStartDate);
      const dailyData = dailyIntervals.map(day => {
        const dayStr = format(day, 'MMM dd');
        const dayExpenses = dailyExpenses.filter(e => 
          format(e.createdAt, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
        );
        const total = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
        return {
          date: dayStr,
          amount: Number(total.toFixed(2)),
          count: dayExpenses.length
        };
      });

      // Monthly spending within selected range
      const monthlyIntervals = eachMonthOfInterval({ start: startDate, end: endDate });
      const monthlyData = monthlyIntervals.map(month => {
        const monthStart = startOfMonth(month);
        const monthEnd = endOfMonth(month);
        const monthExpenses = expenses.filter(e => 
          e.createdAt >= monthStart && e.createdAt <= monthEnd
        );
        const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
        return {
          month: format(month, 'MMM yyyy'),
          amount: Number(total.toFixed(2)),
          count: monthExpenses.length
        };
      });

      // Weekly spending within selected range (limit to 26 weeks for performance)
      const weeksDiff = Math.ceil(daysDiff / 7);
      const weeklyStartDate = weeksDiff > 26 ? subDays(endDate, 26 * 7) : startDate;
      const weeklyIntervals = eachWeekOfInterval(
        { start: weeklyStartDate, end: endDate },
        { weekStartsOn: 1 }
      );
      const weeklyData = weeklyIntervals.map(week => {
        const weekStart = startOfWeek(week, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(week, { weekStartsOn: 1 });
        const weekExpenses = expenses.filter(e => 
          e.createdAt >= weekStart && e.createdAt <= weekEnd
        );
        const total = weekExpenses.reduce((sum, e) => sum + e.amount, 0);
        return {
          week: format(weekStart, 'MMM dd'),
          amount: Number(total.toFixed(2)),
          count: weekExpenses.length
        };
      });

      // Top spending categories
      const topCategories = categoryChartData.slice(0, 5);

      // Calculate statistics based on selected range
      const currentMonth = new Date();
      const lastMonth = subMonths(currentMonth, 1);
      
      const currentMonthExpenses = expenses.filter(e => 
        e.createdAt >= startOfMonth(currentMonth) && e.createdAt <= endDate
      );
      const lastMonthExpenses = expenses.filter(e => 
        e.createdAt >= startOfMonth(lastMonth) && e.createdAt < startOfMonth(currentMonth)
      );

      const currentMonthTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
      const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      const monthOverMonthChange = lastMonthTotal > 0 
        ? Number((((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100).toFixed(1))
        : 0;

      const averageDaily = daysDiff > 0
        ? Number((totalSpending / daysDiff).toFixed(2))
        : 0;

      return {
        success: true,
        data: {
          overview: {
            totalSpending: Number(totalSpending.toFixed(2)),
            totalTransactions: expenses.length,
            currentMonthTotal: Number(currentMonthTotal.toFixed(2)),
            lastMonthTotal: Number(lastMonthTotal.toFixed(2)),
            monthOverMonthChange,
            averageDaily,
            averageTransaction: expenses.length > 0 
              ? Number((totalSpending / expenses.length).toFixed(2))
              : 0
          },
          categoryDistribution: categoryChartData,
          dailySpending: dailyData,
          weeklySpending: weeklyData,
          monthlySpending: monthlyData,
          topCategories
        }
      };

    } catch (error) {
      console.error("Error processing expenses request:", error);
      return {
        success: false,
        error: "Failed to fetch chart data"
      };
    }
  }, { auth: true })