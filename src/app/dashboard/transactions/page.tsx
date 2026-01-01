"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInfiniteTransactions } from "@/queries/expense.query";
import { format } from "date-fns";
import { ArrowDownRight, ArrowUpRight, Loader2, Search, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/blocks/page-header";
import { DateRange } from "react-day-picker";
import Link from "next/link";

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } = useInfiniteTransactions({
    search: debouncedSearch || undefined,
    from: dateRange?.from,
    to: dateRange?.to,
  });

  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allTransactions = data?.pages.flatMap((page) => page.data.transactions) ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4 flex-1">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">Failed to load transactions</p>
          <p className="text-sm text-muted-foreground">Please try again later</p>
        </div>
      </div>
    );
  }

  if (allTransactions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">No transactions found</p>
          <p className="text-sm text-muted-foreground">Start tracking your expenses to see them here</p>
        </div>
      </div>
    );
  }

  const hasActiveFilters = search || dateRange?.from || dateRange?.to;

  const clearFilters = () => {
    setSearch("");
    setDateRange(undefined);
  };

  return (
    <div className="space-y-4 p-4">
      <PageHeader title="Transactions" description="View and manage your expense transactions.">
        <Link href="/dashboard/expenses/new">
          <Button>
            <Plus />
            New Transaction
          </Button>
        </Link>
      </PageHeader>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search transactions or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-9"
          />
          {search && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
              onClick={() => setSearch("")}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <DateRangePicker
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            className="w-full sm:w-auto"
          />
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {allTransactions.map((transaction, index) => {
          const isExpense = transaction.type === "expense";
          const date = new Date(transaction.createdAt);
          const showDateSeparator =
            index === 0 || format(date, "yyyy-MM-dd") !== format(new Date(allTransactions[index - 1].createdAt), "yyyy-MM-dd");

          return (
            <React.Fragment key={transaction.id}>
              {showDateSeparator && (
                <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-2">
                  <h3 className="text-sm font-medium text-muted-foreground">{format(date, "EEEE, MMMM d, yyyy")}</h3>
                </div>
              )}
              <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div
                    className={cn(
                      "flex items-center justify-center h-10 w-10 rounded-full shrink-0",
                      isExpense ? "bg-destructive/10 text-destructive" : "bg-green-500/10 text-green-500"
                    )}>
                    {isExpense ? <ArrowDownRight className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium truncate">{transaction.description || "No description"}</p>
                      <Badge
                        variant="outline"
                        className="shrink-0"
                        style={
                          transaction.categoryColor
                            ? {
                                borderColor: transaction.categoryColor,
                                color: transaction.categoryColor,
                              }
                            : undefined
                        }>
                        {transaction.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{format(date, "h:mm a")}</span>
                      <span>•</span>
                      <span className="capitalize">{transaction.source}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <p className={cn("font-semibold text-lg", isExpense ? "text-destructive" : "text-green-500")}>
                    {isExpense ? "-" : "+"}${transaction.amount.toFixed(2)}
                  </p>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div ref={observerTarget} className="flex justify-center py-4">
        {isFetchingNextPage && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Loading more...</span>
          </div>
        )}
        {!hasNextPage && allTransactions.length > 0 && <p className="text-sm text-muted-foreground">No more transactions to load</p>}
      </div>
    </div>
  );
}
