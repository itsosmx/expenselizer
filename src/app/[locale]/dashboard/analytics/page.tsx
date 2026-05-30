"use client";

import React, { useState } from "react";
import PageHeader from "@/components/blocks/page-header";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { useExpenseAnalytics } from "@/queries/expense.query";
import { endOfMonth, startOfMonth, subMonths } from "date-fns";
import {
  CalendarIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  PieChartIcon,
  BarChart3Icon,
  LineChartIcon,
} from "lucide-react";
import { DateRange } from "react-day-picker";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { getCurrencySymbol } from "@/lib/currencies";
import useSubscription from "@/hooks/use-subscription";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const currencySymbol = getCurrencySymbol(session?.user?.currency);
  const { hasAccess } = useSubscription();
  const t = useTranslations("dashboard.analytics");
  const tc = useTranslations("dashboard.common");
  const formatDate = useFormatDate();

  const [range, setRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const { data, isLoading, error } = useExpenseAnalytics({
    from: range?.from,
    to: range?.to,
  });

  const summary = data?.data?.summary;
  const categoryDistribution = data?.data?.categoryDistribution || [];
  const dailySpending = data?.data?.dailySpending || [];
  const dailyData = data?.data?.dailyData || [];
  const topCategories = data?.data?.topCategories || [];
  const categoryTrends = data?.data?.categoryTrends || [];

  const handleQuickRange = (months: number) => {
    setRange({
      from: startOfMonth(subMonths(new Date(), months)),
      to: endOfMonth(new Date()),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-4">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="flex gap-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-24" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-[500px]" />
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <p className="text-muted-foreground">{t("failedToLoad")}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <PageHeader title={t("title")} description={t("description")}>
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <CalendarIcon />
                {range?.from && range?.to ? `${formatDate(range.from, "MMM d, yyyy")} - ${formatDate(range.to, "MMM d, yyyy")}` : t("selectDateRange")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto overflow-hidden p-0" align="end">
              <Calendar
                className="w-full"
                mode="range"
                defaultMonth={range?.from}
                selected={range}
                onSelect={setRange}
                startMonth={!hasAccess("history") ? range?.from : undefined}
                disableNavigation={!hasAccess("history")}
              />
            </PopoverContent>
          </Popover>
        </div>
      </PageHeader>

      {/* Quick Date Filters */}
      <div className="flex gap-2 flex-wrap items-center justify-center md:justify-start">
        <Button variant="outline" size="sm" onClick={() => handleQuickRange(0)}>
          {t("thisMonth")}
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleQuickRange(2)} disabled={!hasAccess("history")}>
          {t("last3Months")} {!hasAccess("history") && t("proLabel")}
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleQuickRange(5)} disabled={!hasAccess("history")}>
          {t("last6Months")} {!hasAccess("history") && t("proLabel")}
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleQuickRange(11)} disabled={!hasAccess("history")}>
          {t("lastYear")} {!hasAccess("history") && t("proLabel")}
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{t("totalIncome")}</p>
            <h3 className="text-3xl font-bold text-green-600">
              {currencySymbol}
              {summary?.totalIncome.toFixed(2)}
            </h3>
            <div className="flex items-center text-sm">
              {summary && summary.incomeMonthOverMonthChange !== 0 ? (
                <>
                  {summary.incomeMonthOverMonthChange > 0 ? (
                    <>
                      <ArrowUpIcon className="mr-1 h-4 w-4 text-green-500" />
                      <span className="text-green-500">{summary.incomeMonthOverMonthChange.toFixed(1)}% {t("fromLastMonth")}</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownIcon className="mr-1 h-4 w-4 text-destructive" />
                      <span className="text-destructive">{Math.abs(summary.incomeMonthOverMonthChange).toFixed(1)}% {t("fromLastMonth")}</span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">{t("noChange")}</span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{t("totalExpenses")}</p>
            <h3 className="text-3xl font-bold text-destructive">
              {currencySymbol}
              {summary?.totalSpending.toFixed(2)}
            </h3>
            <div className="flex items-center text-sm">
              {summary && summary.monthOverMonthChange !== 0 ? (
                <>
                  {summary.monthOverMonthChange > 0 ? (
                    <>
                      <ArrowUpIcon className="mr-1 h-4 w-4 text-destructive" />
                      <span className="text-destructive">{summary.monthOverMonthChange.toFixed(1)}% {t("fromLastMonth")}</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownIcon className="mr-1 h-4 w-4 text-green-500" />
                      <span className="text-green-500">{Math.abs(summary.monthOverMonthChange).toFixed(1)}% {t("fromLastMonth")}</span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">{t("noChange")}</span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{t("netBalance")}</p>
            <h3 className={cn("text-3xl font-bold", (summary?.netBalance ?? 0) >= 0 ? "text-green-600" : "text-destructive")}>
              {currencySymbol}
              {summary?.netBalance.toFixed(2)}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t("incomeTransactions", { count: summary?.incomeTransactions ?? 0 })} · {t("expenseTransactions", { count: summary?.expenseTransactions ?? 0 })}
            </p>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{t("avgTransaction")}</p>
            <h3 className="text-3xl font-bold">
              {currencySymbol}
              {summary?.averageTransaction.toFixed(2)}
            </h3>
            <p className="text-xs text-muted-foreground">{t("totalTransactions", { count: summary?.totalTransactions ?? 0 })}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <Tabs defaultValue="income-expense" className="space-y-8">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-transparent">
          <TabsTrigger value="income-expense">
            <LineChartIcon className="h-4 w-4" />
            {t("tabs.incomeExpense")}
          </TabsTrigger>
          <TabsTrigger value="trends">
            <LineChartIcon className="h-4 w-4" />
            {t("tabs.trends")}
          </TabsTrigger>
          <TabsTrigger value="categories">
            <PieChartIcon className="h-4 w-4" />
            {t("tabs.categories")}
          </TabsTrigger>
          <TabsTrigger value="comparison">
            <BarChart3Icon className="h-4 w-4" />
            {t("tabs.comparison")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="income-expense" className="space-y-4 grid grid-cols-1">
          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">{t("charts.incomeVsExpense")}</h3>
              <p className="text-sm text-muted-foreground">{t("charts.dailyIncomeExpenseComparison")}</p>
            </div>
            <ChartContainer
              config={{
                income: {
                  label: tc("income"),
                  color: "var(--chart-2)",
                },
                expense: {
                  label: tc("expense"),
                  color: "var(--chart-1)",
                },
                net: {
                  label: tc("net"),
                  color: "var(--chart-3)",
                },
              }}
              className="md:h-100 w-full grid grid-cols-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickFormatter={(value) => formatDate(new Date(value), "MMM d")} className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border bg-background p-2 shadow-sm">
                            <div className="grid gap-2">
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  {formatDate(new Date(payload[0].payload.date), "MMM d, yyyy")}
                                </span>
                                <div className="mt-1 space-y-1">
                                  <div className="flex items-center justify-between gap-4">
                                    <span className="text-[0.70rem] text-green-600">{tc("income")}</span>
                                    <span className="font-bold text-green-600">
                                      {currencySymbol}
                                      {payload[0].payload.income}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-4">
                                    <span className="text-[0.70rem] text-destructive">{tc("expense")}</span>
                                    <span className="font-bold text-destructive">
                                      {currencySymbol}
                                      {payload[0].payload.expense}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-4 border-t pt-1">
                                    <span className="text-[0.70rem]">{tc("net")}</span>
                                    <span className={cn("font-bold", payload[0].payload.net >= 0 ? "text-green-600" : "text-destructive")}>
                                      {currencySymbol}
                                      {payload[0].payload.net}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="var(--chart-2)" strokeWidth={2} name={tc("income")} dot={false} />
                  <Line type="monotone" dataKey="expense" stroke="var(--chart-1)" strokeWidth={2} name={tc("expense")} dot={false} />
                  <Line type="monotone" dataKey="net" stroke="var(--chart-3)" strokeWidth={2} strokeDasharray="5 5" name={tc("net")} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">{t("charts.spendingTrends")}</h3>
              <p className="text-sm text-muted-foreground">{t("charts.dailySpendingOverTime")}</p>
            </div>
            <ChartContainer
              config={{
                amount: {
                  label: tc("amount"),
                  color: "var(--chart-1)",
                },
              }}
              className="md:h-100 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySpending}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickFormatter={(value) => formatDate(new Date(value), "MMM d")} className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border bg-background p-2 shadow-sm">
                            <div className="grid gap-2">
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  {formatDate(new Date(payload[0].payload.date), "MMM d, yyyy")}
                                </span>
                                <span className="font-bold">
                                  {currencySymbol}
                                  {payload[0].value}
                                </span>
                                <span className="text-[0.70rem] text-muted-foreground">{payload[0].payload.count} {tc("count")}</span>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="amount" stroke="var(--chart-1)" fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t("charts.categoryDistribution")}</h3>
                <p className="text-sm text-muted-foreground">{t("charts.spendingByCategory")}</p>
              </div>
              <ChartContainer
                config={{
                  value: {
                    label: tc("amount"),
                  },
                }}
                className="md:h-75 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="var(--chart-1)"
                      dataKey="value">
                      {categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border bg-background p-2 shadow-sm">
                              <div className="grid gap-2">
                                <div className="flex flex-col">
                                  <span className="text-[0.70rem] uppercase text-muted-foreground">{payload[0].name}</span>
                                  <span className="font-bold">
                                    {currencySymbol}
                                    {payload[0].value}
                                  </span>
                                  <span className="text-[0.70rem] text-muted-foreground">{payload[0].payload.percentage.toFixed(1)}% {t("charts.ofTotal")}</span>
                                </div>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t("charts.topCategories")}</h3>
                <p className="text-sm text-muted-foreground">{t("charts.highestSpendingCategories")}</p>
              </div>
              <div className="space-y-4">
                {topCategories.slice(0, 5).map((category, index) => (
                  <div key={category.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-sm font-medium">{category.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold">
                          {currencySymbol}
                          {category.value.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground">{category.percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${category.percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">{t("charts.dailyComparison")}</h3>
              <p className="text-sm text-muted-foreground">{t("charts.amountVsCount")}</p>
            </div>
            <ChartContainer
              config={{
                amount: {
                  label: tc("amount"),
                  color: "var(--chart-1)",
                },
                count: {
                  label: tc("count"),
                  color: "var(--chart-2)",
                },
              }}
              className="md:h-100 grid grid-cols-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySpending}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickFormatter={(value) => formatDate(new Date(value), "MMM d")} className="text-xs" />
                  <YAxis yAxisId="left" className="text-xs" />
                  <YAxis yAxisId="right" orientation="right" className="text-xs" />
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border bg-background p-2 shadow-sm">
                            <div className="grid gap-2">
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  {formatDate(new Date(payload[0].payload.date), "MMM d, yyyy")}
                                </span>
                                <span className="font-bold">
                                  {currencySymbol}
                                  {payload[0].value}
                                </span>
                                <span className="text-[0.70rem] text-muted-foreground">{payload[1].value} {tc("count")}</span>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="amount" fill="var(--chart-1)" name={tc("amount")} />
                  <Bar yAxisId="right" dataKey="count" fill="var(--chart-2)" name={tc("count")} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </TabsContent>
      </Tabs>

      {/* Insights Section */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">{t("insights.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("insights.keyObservations")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {summary && summary.netBalance !== 0 && (
            <div className="flex items-start gap-3 rounded-lg border p-4">
              {summary.netBalance >= 0 ? (
                <TrendingUpIcon className="mt-0.5 h-5 w-5 text-green-500" />
              ) : (
                <TrendingDownIcon className="mt-0.5 h-5 w-5 text-destructive" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium">{summary.netBalance >= 0 ? t("insights.positiveBalance") : t("insights.negativeBalance")}</p>
                <p className="text-xs text-muted-foreground">
                  {summary.netBalance >= 0
                    ? t("insights.positiveBalanceDesc", { amount: `${currencySymbol}${Math.abs(summary.netBalance).toFixed(2)}` })
                    : t("insights.negativeBalanceDesc", { amount: `${currencySymbol}${Math.abs(summary.netBalance).toFixed(2)}` })}
                </p>
              </div>
            </div>
          )}
          {summary && summary.monthOverMonthChange !== 0 && (
            <div className="flex items-start gap-3 rounded-lg border p-4">
              {summary.monthOverMonthChange > 0 ? (
                <TrendingUpIcon className="mt-0.5 h-5 w-5 text-destructive" />
              ) : (
                <TrendingDownIcon className="mt-0.5 h-5 w-5 text-green-500" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium">{summary.monthOverMonthChange > 0 ? t("insights.spendingIncreased") : t("insights.spendingDecreased")}</p>
                <p className="text-xs text-muted-foreground">
                  {summary.monthOverMonthChange > 0
                    ? t("insights.spendingIncreasedDesc", { percentage: Math.abs(summary.monthOverMonthChange).toFixed(1) })
                    : t("insights.spendingDecreasedDesc", { percentage: Math.abs(summary.monthOverMonthChange).toFixed(1) })}
                </p>
              </div>
            </div>
          )}
          {topCategories.length > 0 && (
            <div className="flex items-start gap-3 rounded-lg border p-4">
              <PieChartIcon className="mt-0.5 h-5 w-5 text-primary" />
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("insights.topSpendingCategory")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("insights.topSpendingCategoryDesc", {
                    name: topCategories[0].name,
                    percentage: topCategories[0].percentage.toFixed(1),
                    amount: `${currencySymbol}${topCategories[0].value.toFixed(2)}`,
                  })}
                </p>
              </div>
            </div>
          )}
          {summary && summary.incomeMonthOverMonthChange !== 0 && (
            <div className="flex items-start gap-3 rounded-lg border p-4">
              {summary.incomeMonthOverMonthChange > 0 ? (
                <TrendingUpIcon className="mt-0.5 h-5 w-5 text-green-500" />
              ) : (
                <TrendingDownIcon className="mt-0.5 h-5 w-5 text-destructive" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium">{summary.incomeMonthOverMonthChange > 0 ? t("insights.incomeIncreased") : t("insights.incomeDecreased")}</p>
                <p className="text-xs text-muted-foreground">
                  {summary.incomeMonthOverMonthChange > 0
                    ? t("insights.incomeIncreasedDesc", { percentage: Math.abs(summary.incomeMonthOverMonthChange).toFixed(1) })
                    : t("insights.incomeDecreasedDesc", { percentage: Math.abs(summary.incomeMonthOverMonthChange).toFixed(1) })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
