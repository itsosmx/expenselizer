"use client";

import { useState } from "react";
import { useExpenseCharts } from "@/queries/use-expense-charts";
import { DateRange } from "react-day-picker";
import { subMonths } from "date-fns";
import { ArrowDown, ArrowUp, TrendingUp, DollarSign, Receipt, Calendar, PieChart as PieChartIcon } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/utils";
import Onboarding from "@/components/blocks/onboarding";
import { useSession } from "@/lib/auth-client";
import { getCurrencySymbol } from "@/lib/currencies";

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function DashboardPage() {
  const { data: session } = useSession();
  const currency = session?.user?.currency || "USD";
  const currencySymbol = getCurrencySymbol(currency);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subMonths(new Date(), 6),
    to: new Date(),
  });

  const { data, isLoading, error } = useExpenseCharts({
    startDate: dateRange?.from,
    endDate: dateRange?.to,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading your expense data...</p>
        </div>
      </div>
    );
  }

  if (error || !data?.success || !data.data) {
    return (
      <div className="p-4">
        <Onboarding />
      </div>
    );
  }

  const { overview, categoryDistribution, dailySpending, weeklySpending, monthlySpending, topCategories } = data.data;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header with Date Range Picker */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Track and analyze your spending patterns</p>
        </div>
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} className="md:w-auto" />
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Spending"
          value={`${currencySymbol}${overview.totalSpending.toLocaleString()}`}
          icon={<DollarSign className="w-5 h-5" />}
          trend={overview.monthOverMonthChange}
          description="vs last month"
        />
        <StatCard
          title="Transactions"
          value={overview.totalTransactions.toLocaleString()}
          icon={<Receipt className="w-5 h-5" />}
          description="total expenses"
        />
        <StatCard
          title="This Month"
          value={`${currencySymbol}${overview.currentMonthTotal.toLocaleString()}`}
          icon={<Calendar className="w-5 h-5" />}
          description={`Last month: ${currencySymbol}${overview.lastMonthTotal.toLocaleString()}`}
        />
        <StatCard
          title="Daily Average"
          value={`${currencySymbol}${overview.averageDaily.toLocaleString()}`}
          icon={<TrendingUp className="w-5 h-5" />}
          description={`Avg per transaction: ${currencySymbol}${overview.averageTransaction.toLocaleString()}`}
        />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trends */}
        <div className="bg-card rounded-xl border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Spending Trends</h2>
            <TrendingUp className="w-5 h-5 text-muted-foreground" />
          </div>

          <Tabs defaultValue="daily" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailySpending}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                    labelStyle={{ color: "hsl(var(--popover-foreground))" }}
                  />
                  <Area type="monotone" dataKey="amount" stroke={CHART_COLORS[0]} fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </TabsContent>

            <TabsContent value="weekly" className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklySpending}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="week" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="amount" fill={CHART_COLORS[1]} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>

            <TabsContent value="monthly" className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlySpending}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Line type="monotone" dataKey="amount" stroke={CHART_COLORS[2]} strokeWidth={3} dot={{ fill: CHART_COLORS[2], r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </TabsContent>
          </Tabs>
        </div>

        {/* Category Distribution */}
        <div className="bg-card rounded-xl border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Category Distribution</h2>
            <PieChartIcon className="w-5 h-5 text-muted-foreground" />
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value">
                {categoryDistribution.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Categories */}
      <div className="bg-card rounded-xl border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Top Spending Categories</h2>
        <div className="space-y-3">
          {topCategories.map((category: any, index: number) => (
            <div key={category.name} className="flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold text-white"
                style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium truncate">{category.name}</span>
                  <span className="text-sm font-semibold whitespace-nowrap">{currencySymbol}{category.value.toLocaleString()}</span>
                </div>
                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all"
                    style={{
                      width: `${category.percentage}%`,
                      backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                    }}
                  />
                </div>
              </div>
              <span className="text-sm text-muted-foreground whitespace-nowrap">{category.percentage}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  trend,
  description,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
}) {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;

  return (
    <div className="bg-card rounded-xl border p-5 space-y-3 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        <div className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</div>
      </div>
      <div className="space-y-1">
        <div className="text-2xl md:text-3xl font-bold tracking-tight">{value}</div>
        {(trend !== undefined || description) && (
          <div className="flex items-center gap-2 text-xs">
            {trend !== undefined && (
              <span
                className={cn(
                  "flex items-center gap-1 font-medium",
                  isPositive && "text-red-500",
                  isNegative && "text-green-500",
                  !isPositive && !isNegative && "text-muted-foreground"
                )}>
                {isPositive && <ArrowUp className="w-3 h-3" />}
                {isNegative && <ArrowDown className="w-3 h-3" />}
                {Math.abs(trend)}%
              </span>
            )}
            {description && <span className="text-muted-foreground">{description}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
