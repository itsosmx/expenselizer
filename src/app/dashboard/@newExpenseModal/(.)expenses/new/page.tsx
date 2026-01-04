"use client";

import React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { X, TrendingDown, TrendingUp, Calendar as CalendarIcon, Hash, Tag, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ZCreateExpenseSchema, ICreateExpenseProps } from "@/types/expense.type";
import { useCategories } from "@/queries/category.query";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useSession } from "@/lib/auth-client";
import { getCurrencySymbol } from "@/lib/currencies";
import { Modal } from "@/components/blocks/modal";

export default function NewExpensePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const currencySymbol = getCurrencySymbol(session?.user?.currency);
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  const categories = categoriesData?.data || [];

  const form = useForm<ICreateExpenseProps>({
    resolver: zodResolver(ZCreateExpenseSchema),
    defaultValues: {
      type: "expense",
      createdAt: new Date(),
      amount: 0,
      description: "",
    },
  });

  const transactionType = form.watch("type");
  const selectedAmount = form.watch("amount");
  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(data: ICreateExpenseProps) {
    const payload = {
      ...data,
      createdAt: data.createdAt?.toISOString(),
    };

    const promise = fetch("/api/expenses/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(async (res) => {
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to create transaction");
      }
      return result;
    });

    toast.promise(promise, {
      loading: `Creating ${transactionType}...`,
      success: () => {
        setTimeout(() => router.push("/dashboard/transactions"), 500);
        return `${transactionType === "expense" ? "Expense" : "Income"} created successfully!`;
      },
      error: (err) => {
        return err.message || "Failed to create transaction";
      },
    });
  }

  const handleQuickAmount = (amount: number) => {
    form.setValue("amount", amount, { shouldValidate: true });
  };

  return (
    <Modal>
      <div className="flex flex-col bg-background rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                transactionType === "expense" ? "bg-destructive/10 text-destructive" : "bg-green-500/10 text-green-600"
              )}>
              {transactionType === "expense" ? <TrendingDown className="h-5 w-5" /> : <TrendingUp className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-lg font-semibold">New Transaction</h2>
              <p className="text-sm text-muted-foreground">Track your {transactionType === "expense" ? "spending" : "earnings"}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 grid gap-6">
          <div className="flex-1 space-y-2 overflow-y-auto px-6 pt-4">
            {/* Transaction Type Toggle */}
            <div className="space-y-3">
              <Controller
                name="type"
                control={form.control}
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => field.onChange("expense")}
                      className={cn(
                        "group relative flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all",
                        field.value === "expense"
                          ? "border-destructive bg-destructive/5 shadow-sm"
                          : "border-border bg-background hover:border-muted-foreground/25 hover:bg-accent/50"
                      )}>
                      <div
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-full transition-all",
                          field.value === "expense"
                            ? "bg-destructive text-destructive-foreground"
                            : "bg-muted text-muted-foreground group-hover:bg-destructive/10 group-hover:text-destructive"
                        )}>
                        <TrendingDown className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">Expense</p>
                        <p className="text-xs text-muted-foreground">Money out</p>
                      </div>
                      {field.value === "expense" && (
                        <Badge variant="destructive" className="absolute right-3 top-3">
                          Active
                        </Badge>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => field.onChange("income")}
                      className={cn(
                        "group relative flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all",
                        field.value === "income"
                          ? "border-green-600 bg-green-500/5 shadow-sm"
                          : "border-border bg-background hover:border-muted-foreground/25 hover:bg-accent/50"
                      )}>
                      <div
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-full transition-all",
                          field.value === "income"
                            ? "bg-green-600 text-white"
                            : "bg-muted text-muted-foreground group-hover:bg-green-500/10 group-hover:text-green-600"
                        )}>
                        <TrendingUp className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">Income</p>
                        <p className="text-xs text-muted-foreground">Money in</p>
                      </div>
                      {field.value === "income" && <Badge className="absolute right-3 top-3 bg-green-600 hover:bg-green-700">Active</Badge>}
                    </button>
                  </div>
                )}
              />
              {form.formState.errors.type && <p className="text-sm text-destructive">{form.formState.errors.type.message}</p>}
            </div>

            {/* Amount Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                {/* <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Hash className="h-4 w-4" />
                  Amount
                </label> */}
              </div>

              <Controller
                name="amount"
                control={form.control}
                render={({ field }) => (
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-semibold text-muted-foreground">{currencySymbol}</div>
                    <Input
                      {...field}
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="h-16 pl-12 text-2xl font-semibold"
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                )}
              />
              {form.formState.errors.amount && <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>}
            </div>

            {/* Category */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Tag className="h-4 w-4" />
                Category
              </label>
              <Controller
                name="categoryId"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} key={field.value}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
                            <Sparkles className="h-3 w-3" />
                          </div>
                          No Category
                        </div>
                      </SelectItem>
                      {categoriesLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading categories...
                        </SelectItem>
                      ) : (
                        categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.categoryId && <p className="text-sm text-destructive">{form.formState.errors.categoryId.message}</p>}
            </div>

            {/* Date */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                Date
              </label>
              <Controller
                name="createdAt"
                control={form.control}
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("h-12 w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="h-4 w-4" />
                        {field.value ? format(field.value, "EEEE, MMMM d, yyyy") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {form.formState.errors.createdAt && <p className="text-sm text-destructive">{form.formState.errors.createdAt.message}</p>}
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MessageSquare className="h-4 w-4" />
                Description
                <Badge variant="secondary" className="ml-auto text-xs">
                  Optional
                </Badge>
              </label>
              <Controller
                name="description"
                control={form.control}
                render={({ field }) => <Textarea {...field} placeholder="What was this transaction for?" rows={4} className="resize-none" />}
              />
              {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-background/95 px-6">
            <div className="flex gap-3">
              <Button size="lg" type="button" variant="outline" className="flex-1" onClick={() => router.back()} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                type="submit"
                size={"lg"}
                className={cn("flex-1 shadow-sm", transactionType === "income" && "bg-green-600 hover:bg-green-700")}
                disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    {transactionType === "expense" ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                    Create {transactionType === "expense" ? "Expense" : "Income"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
}
