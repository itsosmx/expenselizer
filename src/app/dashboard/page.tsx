"use client";
import PageHeader from "@/components/blocks/page-header";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useExpenseOverview } from "@/queries/expense.query";
import { differenceInDays, format, subDays } from "date-fns";
import { ArrowDownIcon, ArrowUpIcon, CalendarIcon, TrendingUpIcon, WalletIcon, ReceiptIcon, TargetIcon } from "lucide-react";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { getCurrencySymbol } from "@/lib/currencies";
import Onboarding from "@/components/blocks/onboarding";
import useSubscription from "@/hooks/use-subscription";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export default function DashboardPage() {
  const { data: session } = useSession();
  const currencySymbol = getCurrencySymbol(session?.user?.currency);
  const { hasAccess } = useSubscription();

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
      <PageHeader title="Overview" description="Summary of your recent activity and statistics">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <CalendarIcon />
              {range?.from && range?.to ? `${format(range.from, "MMM d")} - ${format(range.to, "MMM d, yyyy")}` : "Select date range"}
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
          <p className="text-muted-foreground">Failed to load overview data</p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Spending</p>
                  <h3 className="mt-2 text-2xl font-bold">
                    {currencySymbol}
                    {overview?.totalSpending.toFixed(2)}
                  </h3>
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
                    <span className="ml-1 text-muted-foreground">vs last {selectedPeriodDays ?? "N/A"} days</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">No previous data</span>
                )}
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                  <h3 className="mt-2 text-2xl font-bold">{overview?.totalTransactions}</h3>
                </div>
                <div className="rounded-full bg-blue-500/10 p-3">
                  <ReceiptIcon className="h-5 w-5 text-blue-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>Total expense entries</span>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Daily Average</p>
                  <h3 className="mt-2 text-2xl font-bold">
                    {currencySymbol}
                    {overview?.averageDaily.toFixed(2)}
                  </h3>
                </div>
                <div className="rounded-full bg-purple-500/10 p-3">
                  <TrendingUpIcon className="h-5 w-5 text-purple-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>Average per day</span>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Transaction</p>
                  <h3 className="mt-2 text-2xl font-bold">
                    {currencySymbol}
                    {overview?.averageTransaction.toFixed(2)}
                  </h3>
                </div>
                <div className="rounded-full bg-orange-500/10 p-3">
                  <TargetIcon className="h-5 w-5 text-orange-500" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-muted-foreground">
                <span>Per transaction</span>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-7">
            {/* Daily Spending Chart */}
            <div className="rounded-lg border bg-card p-6 shadow-sm lg:col-span-4">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">Daily Spending Trend</h3>
                <p className="text-sm text-muted-foreground">Your spending pattern over the {selectedPeriodDays ?? "N/A"} days</p>
              </div>
              {dailySpending.length > 0 ? (
                <ChartContainer
                  config={{
                    amount: {
                      label: "Amount",
                      color: "var(--chart-1)",
                    },
                  }}
                  className="md:h-100 w-full grid grid-cols-1">
                  <AreaChart data={dailySpending}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(value) => format(new Date(value), "MMM d")} className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent formatter={(value) => `${currencySymbol}${Number(value).toFixed(2)}`} />} />
                    <Area type="monotone" dataKey="amount" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.2} />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <div className="flex h-64 items-center justify-center text-muted-foreground">No spending data available</div>
              )}
            </div>

            {/* Category Distribution */}
            <div className="rounded-lg border bg-card p-6 shadow-sm lg:col-span-3">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">Top Categories</h3>
                <p className="text-sm text-muted-foreground">Spending by category</p>
              </div>
              {topCategories.length > 0 ? (
                <ChartContainer
                  config={{
                    value: {
                      label: "Amount",
                    },
                  }}
                  className="md:h-100 w-full grid grid-cols-1">
                  <PieChart>
                    <Pie
                      data={topCategories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry) => `${entry.name}: ${currencySymbol}${entry.value.toFixed(0)}`}>
                      {topCategories.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value, name) => [`${currencySymbol}${Number(value).toFixed(2)}`, name]} />}
                    />
                  </PieChart>
                </ChartContainer>
              ) : (
                <div className="flex h-64 items-center justify-center text-muted-foreground">No category data available</div>
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-lg border bg-card shadow-sm">
            <div className="border-b p-6">
              <h3 className="text-lg font-semibold">Recent Transactions</h3>
              <p className="text-sm text-muted-foreground">Your latest expense entries</p>
            </div>
            <div className="p-6">
              {recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{transaction.description || "No description"}</p>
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
                          <span>{format(new Date(transaction.createdAt), "MMM d, yyyy • h:mm a")}</span>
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
                          {currencySymbol}
                          {transaction.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-muted-foreground">No transactions found</p>
                  <p className="mt-1 text-sm text-muted-foreground">Start tracking your expenses to see them here</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
