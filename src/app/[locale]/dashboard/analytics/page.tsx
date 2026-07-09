"use client";

import { useState } from "react";
import PageHeader from "@/components/blocks/page-header";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { useExpenseAnalytics } from "@/queries/expense.query";
import { endOfDay, endOfMonth, startOfMonth, subMonths, subWeeks } from "date-fns";
import { CalendarIcon, TrendingDownIcon, TrendingUpIcon, ArrowUpIcon, ArrowDownIcon, PieChartIcon, BarChart3Icon, LineChartIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import { cn, money } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import useSubscription from "@/hooks/use-subscription";
import { useLocale, useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";
import { arSA } from "date-fns/locale";
import { trackSelectContent } from "@/lib/analytics";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const currency = session?.user?.currency ?? "USD";
  const { hasAccess } = useSubscription();
  const t = useTranslations("dashboard.analytics");
  const tc = useTranslations("dashboard.common");
  const formatDate = useFormatDate();
  const locale = useLocale();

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
    trackSelectContent({ content_type: "quick_date_range", item_id: `${months}_months`, location: "analytics_page" });
    setRange({
      from: startOfMonth(subMonths(new Date(), months)),
      to: endOfMonth(new Date()),
    });
  };

  const handleQuickWeek = () => {
    trackSelectContent({ content_type: "quick_date_range", item_id: "last_7_days", location: "analytics_page" });
    setRange({
      from: subWeeks(new Date(), 1),
      to: endOfDay(new Date()),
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
                {range?.from && range?.to
                  ? `${formatDate(range.from, "MMM d, yyyy")} - ${formatDate(range.to, "MMM d, yyyy")}`
                  : t("selectDateRange")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto overflow-hidden p-0" align="end">
              <Calendar
                className="w-full"
                mode="range"
                defaultMonth={range?.from}
                selected={range}
                dir={locale === "ar" ? "rtl" : "ltr"}
                locale={locale === "ar" ? arSA : undefined}
                numberOfMonths={2}
                onSelect={(range) => {
                  trackSelectContent({ content_type: "date_range", item_id: "analytics", location: "analytics_page" });
                  setRange(range);
                }}
                startMonth={!hasAccess("history") ? range?.from : undefined}
                disableNavigation={!hasAccess("history")}
              />
            </PopoverContent>
          </Popover>
        </div>
      </PageHeader>

      {/* Quick Date Filters */}
      <div className="flex gap-2 flex-wrap items-center justify-center md:justify-start">
        <Button variant="outline" size="sm" onClick={handleQuickWeek}>
          {t("lastWeek")}
        </Button>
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
            <h3 className="text-3xl font-bold text-green-600">{summary ? money(summary.totalIncome, currency) : "-"}</h3>
            <div className="flex items-center text-sm">
              {summary && summary.incomeMonthOverMonthChange !== 0 ? (
                <>
                  {summary.incomeMonthOverMonthChange > 0 ? (
                    <>
                      <ArrowUpIcon className="mr-1 h-4 w-4 text-green-500" />
                      <span className="text-green-500">
                        {summary.incomeMonthOverMonthChange.toFixed(1)}% {t("fromLastMonth")}
                      </span>
                    </>
                  ) : (
                    <>
                      <ArrowDownIcon className="mr-1 h-4 w-4 text-destructive" />
                      <span className="text-destructive">
                        {Math.abs(summary.incomeMonthOverMonthChange).toFixed(1)}% {t("fromLastMonth")}
                      </span>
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
            <h3 className="text-3xl font-bold text-destructive">{summary ? money(summary.totalSpending, currency) : "-"}</h3>
            <div className="flex items-center text-sm">
              {summary && summary.monthOverMonthChange !== 0 ? (
                <>
                  {summary.monthOverMonthChange > 0 ? (
                    <>
                      <ArrowUpIcon className="mr-1 h-4 w-4 text-destructive" />
                      <span className="text-destructive">
                        {summary.monthOverMonthChange.toFixed(1)}% {t("fromLastMonth")}
                      </span>
                    </>
                  ) : (
                    <>
                      <ArrowDownIcon className="mr-1 h-4 w-4 text-green-500" />
                      <span className="text-green-500">
                        {Math.abs(summary.monthOverMonthChange).toFixed(1)}% {t("fromLastMonth")}
                      </span>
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
              {summary ? money(summary.netBalance, currency) : "-"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t("incomeTransactions", { count: summary?.incomeTransactions ?? 0 })} ·{" "}
              {t("expenseTransactions", { count: summary?.expenseTransactions ?? 0 })}
            </p>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{t("avgTransaction")}</p>
            <h3 className="text-3xl font-bold">{summary ? money(summary.averageTransaction, currency) : "-"}</h3>
            <p className="text-xs text-muted-foreground">{t("totalTransactions", { count: summary?.totalTransactions ?? 0 })}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <Tabs
        defaultValue="income-expense"
        className="space-y-8"
        onValueChange={(value) => trackSelectContent({ content_type: "analytics_tab", item_id: value, location: "analytics_page" })}>
        <TabsList className="w-full">
          <TabsTrigger value="income-expense">
            <LineChartIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("tabs.incomeExpense")}</span>
          </TabsTrigger>
          <TabsTrigger value="trends">
            <LineChartIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("tabs.trends")}</span>
          </TabsTrigger>
          <TabsTrigger value="categories">
            <PieChartIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("tabs.categories")}</span>
          </TabsTrigger>
          <TabsTrigger value="comparison">
            <BarChart3Icon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("tabs.comparison")}</span>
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
              className="h-[280px] md:h-[400px] w-full">
              <LineChart data={dailyData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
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
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" orientation={locale === "ar" ? "right" : "left"} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(new Date(value), "MMM d")}
                  className="text-xs"
                  interval="preserveStartEnd"
                  reversed={locale === "ar"}
                />
                <YAxis className="text-xs" tickMargin={locale === "ar" ? 40 : 0} width={55} orientation={locale === "ar" ? "right" : "left"} />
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
                                  <span className="font-bold text-green-600">{money(payload[0].payload.income, currency)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                  <span className="text-[0.70rem] text-destructive">{tc("expense")}</span>
                                  <span className="font-bold text-destructive">{money(payload[0].payload.expense, currency)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4 border-t pt-1">
                                  <span className="text-[0.70rem]">{tc("net")}</span>
                                  <span className={cn("font-bold", payload[0].payload.net >= 0 ? "text-green-600" : "text-destructive")}>
                                    {money(payload[0].payload.net, currency)}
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
            </ChartContainer>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4 grid grid-cols-1">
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
              className="h-[280px] md:h-[400px] w-full">
              <AreaChart data={dailySpending} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" orientation={locale === "ar" ? "right" : "left"} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(new Date(value), "MMM d")}
                  className="text-xs"
                  interval="preserveStartEnd"
                  reversed={locale === "ar"}
                />
                <YAxis className="text-xs" tickMargin={locale === "ar" ? 40 : 0} width={55} orientation={locale === "ar" ? "right" : "left"} />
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
                              <span className="font-bold">{money(Number(payload[0].value), currency)}</span>
                              <span className="text-[0.70rem] text-muted-foreground">
                                {payload[0].payload.count} {tc("count")}
                              </span>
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
            </ChartContainer>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4 grid grid-cols-1">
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
                className="w-full">
                <PieChart>
                  <Pie data={categoryDistribution} cx="50%" cy="50%" labelLine={false} outerRadius="40%" fill="var(--chart-1)" dataKey="value">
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
                                <span className="font-bold">{money(Number(payload[0].value), currency)}</span>
                                <span className="text-[0.70rem] text-muted-foreground">
                                  {payload[0].payload.percentage.toFixed(1)}% {t("charts.ofTotal")}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ChartContainer>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {categoryDistribution.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-xs text-muted-foreground">{entry.name}</span>
                    <span className="text-xs font-medium">{entry.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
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
                        <div className="text-sm font-bold">{money(category.value, currency)}</div>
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

        <TabsContent value="comparison" className="space-y-4 grid grid-cols-1">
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
              className="h-[280px] md:h-[400px] w-full">
              <BarChart data={dailySpending} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" orientation={locale === "ar" ? "right" : "left"} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(new Date(value), "MMM d")}
                  className="text-xs"
                  interval="preserveStartEnd"
                  reversed={locale === "ar"}
                />
                <YAxis
                  yAxisId="left"
                  className="text-xs"
                  width={55}
                  orientation={locale === "ar" ? "right" : "left"}
                  tickMargin={locale === "ar" ? 40 : 0}
                />
                <YAxis
                  yAxisId="right"
                  orientation={locale === "ar" ? "left" : "right"}
                  className="text-xs"
                  width={30}
                  tickMargin={locale === "ar" ? 20 : 0}
                />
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
                              <span className="font-bold">{money(Number(payload[0].value), currency)}</span>
                              <span className="text-[0.70rem] text-muted-foreground">
                                {payload[1].value} {tc("count")}
                              </span>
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
                    ? t("insights.positiveBalanceDesc", { amount: money(Math.abs(summary.netBalance), currency) })
                    : t("insights.negativeBalanceDesc", { amount: money(Math.abs(summary.netBalance), currency) })}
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
                <p className="text-sm font-medium">
                  {summary.monthOverMonthChange > 0 ? t("insights.spendingIncreased") : t("insights.spendingDecreased")}
                </p>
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
                    amount: money(topCategories[0].value, currency),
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
                <p className="text-sm font-medium">
                  {summary.incomeMonthOverMonthChange > 0 ? t("insights.incomeIncreased") : t("insights.incomeDecreased")}
                </p>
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
