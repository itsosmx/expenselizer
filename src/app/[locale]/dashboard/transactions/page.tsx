"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInfiniteTransactions } from "@/queries/expense.query";
import { Search, X, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/blocks/page-header";
import { DateRange } from "react-day-picker";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";
import { trackSearch, trackCTAClick } from "@/lib/analytics";
import TransactionCard from "@/components/blocks/transaction-card";

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const t = useTranslations("dashboard.transactions");
  const formatDate = useFormatDate();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search) {
        trackSearch({ search_term: search, location: "transactions_page" });
      }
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
      { threshold: 0.1 },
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
          <p className="text-muted-foreground">{t("failedToLoad")}</p>
          <p className="text-sm text-muted-foreground">{t("tryAgainLater")}</p>
        </div>
      </div>
    );
  }

  if (allTransactions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">{t("noTransactionsFound")}</p>
          <p className="text-sm text-muted-foreground">{t("startTrackingExpenses")}</p>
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
      <PageHeader title={t("title")} description={t("description")}>
        <Link href="/dashboard/expenses/new" onClick={() => trackCTAClick("new_transaction", "New Transaction", "transactions_page")}>
          <Button>
            <Plus />
            {t("newTransaction")}
          </Button>
        </Link>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t("searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 pr-9" />
          {search && (
            <Button variant="ghost" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0" onClick={() => setSearch("")}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} className="w-full sm:w-auto" />
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={() => {
                trackCTAClick("clear_filters", "Clear Filters", "transactions_page");
                clearFilters();
              }}>
              {t("clear")}
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {allTransactions.map((transaction, index) => {
          const date = new Date(transaction.createdAt);
          const showDateSeparator =
            index === 0 || formatDate(date, "yyyy-MM-dd") !== formatDate(new Date(allTransactions[index - 1].createdAt), "yyyy-MM-dd");

          return (
            <React.Fragment key={transaction.id}>
              {showDateSeparator && (
                <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-2">
                  <h3 className="text-sm font-medium text-muted-foreground">{formatDate(date, "EEEE, MMMM d, yyyy")}</h3>
                </div>
              )}
              <TransactionCard transaction={transaction} variant="card" location="transactions_page" />
            </React.Fragment>
          );
        })}
      </div>

      <div ref={observerTarget} className="flex justify-center py-4">
        {isFetchingNextPage && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="text-sm">{t("loadingMore")}</span>
          </div>
        )}
        {!hasNextPage && allTransactions.length > 0 && <p className="text-sm text-muted-foreground">{t("noMoreTransactions")}</p>}
      </div>
    </div>
  );
}
