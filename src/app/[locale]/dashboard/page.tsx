"use client";
import PageHeader from "@/components/blocks/page-header";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useExpenseOverview } from "@/queries/expense.query";
import { differenceInDays, subDays } from "date-fns";
import { ArrowDownIcon, ArrowUpIcon, CalendarIcon, TrendingUpIcon, WalletIcon, ReceiptIcon, TargetIcon } from "lucide-react";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { cn, money } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import useSubscription from "@/hooks/use-subscription";
import { useLocale, useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";
import { arSA } from "date-fns/locale";
import { trackSelectContent } from "@/lib/analytics";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function DashboardPage() {
  const { data: session } = useSession();
  const currency = session?.user?.currency ?? "USD";
  const { hasAccess } = useSubscription();
  const t = useTranslations("dashboard.overview");
  const tc = useTranslations("dashboard.common");
  const formatDate = useFormatDate();
  const locale = useLocale();

  const [range, setRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });

  const { data, isLoading, error } = useExpenseOverview({
    from: range?.from,
    to: range?.to,
  });

  const overview = data?.data?.overview;
  const categoryDistribution = data?.data?.categoryDistribution || [];
  const dailySpending = data?.data?.dailySpending || [];
  const topCategories = data?.data?.topCategories || [];
  const recentTransactions = data?.data?.recentTransactions || [];
  const selectedPeriodDays = range?.from && range?.to ? differenceInDays(range.to, range.from) : null;

  return (
    <div className="p-4 space-y-6 relative">
      <PageHeader title={t("title")} description={t("description")}>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <CalendarIcon />
              {range?.from && range?.to ? `${formatDate(range.from, "MMM d")} - ${formatDate(range.to, "MMM d, yyyy")}` : t("selectDateRange")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="end">
            <Calendar
              className="w-full"
              mode="range"
              defaultMonth={range?.from}
              selected={range}
              onSelect={(range) => {
                trackSelectContent({ content_type: "date_range", item_id: "dashboard_overview", location: "dashboard" });
                setRange(range);
              }}
              startMonth={!hasAccess("history") ? range?.from : undefined}
              disableNavigation={!hasAccess("history")}
              dir={locale === "ar" ? "rtl" : "ltr"}
              locale={locale === "ar" ? arSA : undefined}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </PageHeader>
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-7">
            <Skeleton className="h-80 lg:col-span-4" />
            <Skeleton className="h-80 lg:col-span-3" />
          </div>
        </div>
      ) : error || !data?.success ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <p className="text-muted-foreground">{t("failedToLoad")}</p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            {t("retry")}
          </Button>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("totalSpending")}</p>
                  <h3 className="mt-2 text-2xl font-bold">{overview ? money(overview.totalSpending, currency) : "-"}</h3>
                </div>
                <div className="rounded-full bg-primary/10 p-3">
                  <WalletIcon className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                {overview && overview.monthOverMonthChange !== 0 ? (
                  <>
                    {overview.monthOverMonthChange > 0 ? (
                      <ArrowUpIcon className="mr-1 h-4 w-4 text-destructive" />
                    ) : (
                      <ArrowDownIcon className="mr-1 h-4 w-4 text-green-500" />
                    )}
                    <span className={overview.monthOverMonthChange > 0 ? "text-destructive" : "text-green-500"}>
                      {Math.abs(overview.monthOverMonthChange).toFixed(1)}%
                    </span>
                    <span className="ml-1 text-muted-foreground">{selectedPeriodDays ? t("vsLastDays", { days: selectedPeriodDays }) : ""}</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">{t("noPreviousData")}</span>
                )}
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("transactions")}</p>
                  <h3 className="mt-2 text-2xl font-bold">{overview?.totalTransactions}</h3>
                </div>
                <div className="rounded-full bg-blue-500/10 p-3">
                  <ReceiptIcon className="h-5 w-5 text-blue-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>{t("totalExpenseEntries")}</span>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("dailyAverage")}</p>
                  <h3 className="mt-2 text-2xl font-bold">{overview ? money(overview.averageDaily, currency) : "-"}</h3>
                </div>
                <div className="rounded-full bg-purple-500/10 p-3">
                  <TrendingUpIcon className="h-5 w-5 text-purple-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>{t("averagePerDay")}</span>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("avgTransaction")}</p>
                  <h3 className="mt-2 text-2xl font-bold">{overview ? money(overview.averageTransaction, currency) : "-"}</h3>
                </div>
                <div className="rounded-full bg-orange-500/10 p-3">
                  <TargetIcon className="h-5 w-5 text-orange-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>{t("perTransaction")}</span>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-7">
            {/* Daily Spending Chart */}
            <div className="rounded-lg border bg-card p-6 shadow-sm lg:col-span-4">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t("dailySpendingTrend")}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedPeriodDays ? t("spendingPatternOverDays", { days: selectedPeriodDays }) : ""}
                </p>
              </div>
              {dailySpending.length > 0 ? (
                <ChartContainer
                  config={{
                    amount: {
                      label: t("amount"),
                      color: "var(--chart-1)",
                    },
                  }}
                  className="md:h-100 w-full grid grid-cols-1">
                  <AreaChart data={dailySpending}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(value) => formatDate(new Date(value), "MMM d")} className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent formatter={(value) => money(Number(value), currency)} />} />
                    <Area type="monotone" dataKey="amount" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.2} />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <div className="flex h-64 items-center justify-center text-muted-foreground">{t("noSpendingData")}</div>
              )}
            </div>

            {/* Category Distribution */}
            <div className="rounded-lg border bg-card p-6 shadow-sm lg:col-span-3">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t("topCategories")}</h3>
                <p className="text-sm text-muted-foreground">{t("spendingByCategory")}</p>
              </div>
              {topCategories.length > 0 ? (
                <>
                  <ChartContainer
                    config={{
                      value: {
                        label: t("amount"),
                      },
                    }}
                    className="md:h-100 w-full grid grid-cols-1">
                    <PieChart>
                      <Pie data={topCategories} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                        {topCategories.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent formatter={(value, name) => [money(Number(value), currency), name]} />} />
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
                </>
              ) : (
                <div className="flex h-64 items-center justify-center text-muted-foreground">{t("noCategoryData")}</div>
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-lg border bg-card shadow-sm">
            <div className="border-b p-6">
              <h3 className="text-lg font-semibold">{t("recentTransactions")}</h3>
              <p className="text-sm text-muted-foreground">{t("latestExpenseEntries")}</p>
            </div>
            <div className="p-6">
              {recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{transaction.description || t("noDescription")}</p>
                          <Badge variant="outline" className="text-xs">
                            {transaction.category}
                          </Badge>
                          {transaction.type && (
                            <Badge variant={transaction.type === "income" ? "default" : "secondary"} className="text-xs capitalize">
                              {transaction.type}
                            </Badge>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{formatDate(new Date(transaction.createdAt), "MMM d, yyyy • h:mm a")}</span>
                          {transaction.source && (
                            <>
                              <span>•</span>
                              <span className="capitalize">{transaction.source}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn("text-lg font-semibold", transaction.type === "income" ? "text-green-500" : "text-destructive")}>
                          {transaction.type === "income" ? "+" : "-"}
                          {money(transaction.amount, currency)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-muted-foreground">{t("noTransactionsFound")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t("startTrackingExpenses")}</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
