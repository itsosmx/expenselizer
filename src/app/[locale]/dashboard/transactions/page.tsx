"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInfiniteTransactions, useDeleteTransaction, useUpdateTransaction } from "@/queries/expense.query";
import { ArrowDownRight, ArrowUpRight, Loader2, Search, X, Plus, Trash2, Pencil } from "lucide-react";
import { cn, money } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import PageHeader from "@/components/blocks/page-header";
import { DateRange } from "react-day-picker";
import Link from "next/link";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ZUpdateExpenseSchema } from "@/types/expense.type";
import { useCategories } from "@/queries/category.query";
import { useLocale, useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";
import { useSession } from "@/lib/auth-client";
import { trackExpenseDeleted, trackExpenseEdited, trackSearch, trackCTAClick } from "@/lib/analytics";

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<{
    id: string;
    amount: number;
    description: string | null;
    categoryId?: string | null;
    type: string;
  } | null>(null);

  const t = useTranslations("dashboard.transactions");
  const tc = useTranslations("dashboard.common");
  const formatDate = useFormatDate();
  const { data: session } = useSession();
  const currency = session?.user?.currency ?? "USD";

  const editSchema = z.object({
    amount: z.number().positive({ message: tc("amountMustBePositive") }),
    description: ZUpdateExpenseSchema.shape.description,
    categoryId: z.string().optional(),
    type: z.enum(["expense", "income"]),
  });

  const editForm = useForm<z.infer<typeof editSchema>>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      amount: 0,
      description: "",
      categoryId: "none",
      type: "expense",
    },
  });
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
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];
  const deleteTransaction = useDeleteTransaction();
  const updateTransaction = useUpdateTransaction();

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

  const handleDeleteTransaction = (transactionId: string, type?: string) => {
    setDeletingId(transactionId);
    trackExpenseDeleted({ type: type as "expense" | "income" | undefined, location: "transactions_page" });
    const promise = deleteTransaction.mutateAsync(transactionId);

    toast.promise(promise, {
      loading: t("deleting"),
      success: t("deleted"),
      error: (error) => error.message || t("deleteFailed"),
    });

    promise.finally(() => setDeletingId(null));
  };

  const openEdit = (transaction: { id: string; amount: number; description: string | null; categoryId?: string | null; type: string }) => {
    setEditingTransaction(transaction);
    editForm.reset({
      amount: transaction.amount,
      description: transaction.description || "",
      categoryId: transaction.categoryId ?? "none",
      type: transaction.type as "expense" | "income",
    });
  };

  const closeEdit = () => {
    setEditingTransaction(null);
    editForm.reset({ amount: 0, description: "" });
  };

  const onEditSubmit = (values: z.infer<typeof editSchema>) => {
    if (!editingTransaction) return;

    trackExpenseEdited({ type: values.type, amount: values.amount, category: values.categoryId, location: "transactions_page" });

    const payload = {
      amount: values.amount,
      description: values.description?.trim() ?? "",
      categoryId: values.categoryId === "none" ? null : values.categoryId,
      type: values.type,
    };

    const promise = updateTransaction.mutateAsync({ id: editingTransaction.id, data: payload });

    toast.promise(promise, {
      loading: t("updating"),
      success: t("updated"),
      error: (error) => error.message || t("updateFailed"),
    });

    promise.then(() => closeEdit());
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
            <Button variant="outline" onClick={() => {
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
          const isExpense = transaction.type === "expense";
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
              <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div
                    className={cn(
                      "flex items-center justify-center h-10 w-10 rounded-full shrink-0",
                      isExpense ? "bg-destructive/10 text-destructive" : "bg-green-500/10 text-green-500",
                    )}>
                    {isExpense ? <ArrowDownRight className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium truncate">{transaction.description || t("noDescription")}</p>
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
                      <span>{formatDate(date, "h:mm a")}</span>
                      <span>•</span>
                      <span className="capitalize">{transaction.source}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  <div className="text-right">
                    <p className={cn("font-semibold text-lg", isExpense ? "text-destructive" : "text-green-500")}>
                      {isExpense ? "-" : "+"}
                      {money(transaction.amount, currency)}
                    </p>
                  </div>
                  <Dialog open={editingTransaction?.id === transaction.id} onOpenChange={(open) => (!open ? closeEdit() : openEdit(transaction))}>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-primary"
                        aria-label={tc("edit")}
                        disabled={updateTransaction.isPending && editingTransaction?.id === transaction.id}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{t("editTransaction")}</DialogTitle>
                        <DialogDescription>{t("editDialogDescription")}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-2">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground" htmlFor="amount">
                            {tc("amount")}
                          </label>
                          <Input id="amount" type="number" step="0.01" {...editForm.register("amount", { valueAsNumber: true })} />
                          {editForm.formState.errors.amount && <p className="text-sm text-destructive">{editForm.formState.errors.amount.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground" htmlFor="description">
                            {t("description")}
                          </label>
                          <Input id="description" placeholder={tc("optional")} {...editForm.register("description")} />
                          {editForm.formState.errors.description && (
                            <p className="text-sm text-destructive">{editForm.formState.errors.description.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground" htmlFor="category">
                            {t("category")}
                          </label>
                          <Select value={editForm.watch("categoryId") ?? "none"} onValueChange={(value) => editForm.setValue("categoryId", value)}>
                            <SelectTrigger id="category" className="w-full">
                              <SelectValue placeholder={t("selectCategory")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">{tc("none")}</SelectItem>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {editForm.formState.errors.categoryId && (
                            <p className="text-sm text-destructive">{editForm.formState.errors.categoryId.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">{t("type")}</p>
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { value: "expense", label: tc("expense") },
                                { value: "income", label: tc("income") },
                              ] as const
                            ).map((option) => (
                              <Button
                                key={option.value}
                                type="button"
                                variant={editForm.watch("type") === option.value ? "default" : "outline"}
                                className="w-full"
                                onClick={() => editForm.setValue("type", option.value)}>
                                {option.label}
                              </Button>
                            ))}
                          </div>
                          {editForm.formState.errors.type && <p className="text-sm text-destructive">{editForm.formState.errors.type.message}</p>}
                        </div>
                      </div>
                      <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                        <Button variant="outline" type="button" onClick={closeEdit} disabled={updateTransaction.isPending}>
                          {tc("cancel")}
                        </Button>
                        <Button type="button" onClick={editForm.handleSubmit(onEditSubmit)} disabled={updateTransaction.isPending}>
                          {updateTransaction.isPending && editingTransaction?.id === transaction.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {t("saveChanges")}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-destructive"
                        aria-label={tc("delete")}
                        disabled={deletingId === transaction.id && deleteTransaction.isPending}>
                        {deletingId === transaction.id && deleteTransaction.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t("deleteConfirmTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t("deleteConfirmDescription", { description: transaction.description || t("noDescription") })}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteTransaction.isPending}>{tc("cancel")}</AlertDialogCancel>
                          <AlertDialogAction
                          disabled={deleteTransaction.isPending}
                          onClick={() => handleDeleteTransaction(transaction.id, transaction.type)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          {tc("delete")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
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
            <span className="text-sm">{t("loadingMore")}</span>
          </div>
        )}
        {!hasNextPage && allTransactions.length > 0 && <p className="text-sm text-muted-foreground">{t("noMoreTransactions")}</p>}
      </div>
    </div>
  );
}
