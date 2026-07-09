"use client";

import React, { Activity, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn, money } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/lib/date-formatter";
import { toast } from "sonner";
import { ArrowDownRight, ArrowUpRight, Loader2, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDeleteTransaction, useUpdateTransaction } from "@/queries/expense.query";
import { useCategories } from "@/queries/category.query";
import { trackExpenseDeleted, trackExpenseEdited } from "@/lib/analytics";

export interface TransactionCardProps {
  transaction: {
    id: string;
    amount: number;
    description: string | null;
    category: string;
    categoryId?: string | null;
    categoryColor?: string | null;
    createdAt: string;
    source?: string | null;
    type: string;
  };
  dateFormat?: string;
  location: string;
  variant?: "card" | "list";
  className?: string;
  actions?: boolean;
}

export default function TransactionCard({
  transaction,
  dateFormat = "h:mm a",
  location,
  variant = "card",
  className,
  actions = true,
}: TransactionCardProps) {
  const t = useTranslations("dashboard.transactions");
  const tc = useTranslations("dashboard.common");
  const formatDate = useFormatDate();
  const { data: session } = useSession();
  const currency = session?.user?.currency ?? "USD";

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];
  const deleteTransaction = useDeleteTransaction();
  const updateTransaction = useUpdateTransaction();

  const editSchema = z.object({
    amount: z.number().positive({ message: tc("amountMustBePositive") }),
    description: z.string().optional(),
    categoryId: z.string().optional(),
    type: z.enum(["expense", "income"]),
  });

  const editForm = useForm<z.infer<typeof editSchema>>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      amount: transaction.amount,
      description: transaction.description || "",
      categoryId: transaction.categoryId ?? "none",
      type: transaction.type as "expense" | "income",
    },
  });

  const openEdit = () => {
    setIsEditing(true);
    editForm.reset({
      amount: transaction.amount,
      description: transaction.description || "",
      categoryId: transaction.categoryId ?? "none",
      type: transaction.type as "expense" | "income",
    });
  };

  const closeEdit = () => {
    setIsEditing(false);
    editForm.reset({ amount: 0, description: "" });
  };

  const handleDelete = () => {
    setIsDeleting(true);
    trackExpenseDeleted({ type: transaction.type as "expense" | "income" | undefined, location });
    const promise = deleteTransaction.mutateAsync(transaction.id);
    toast.promise(promise, {
      loading: t("deleting"),
      success: t("deleted"),
      error: (error) => error.message || t("deleteFailed"),
    });
    promise.finally(() => setIsDeleting(false));
  };

  const onEditSubmit = (values: z.infer<typeof editSchema>) => {
    trackExpenseEdited({ type: values.type, amount: values.amount, category: values.categoryId, location });
    const payload = {
      amount: values.amount,
      description: values.description?.trim() ?? "",
      categoryId: values.categoryId === "none" ? null : values.categoryId,
      type: values.type,
    };
    const promise = updateTransaction.mutateAsync({ id: transaction.id, data: payload });
    toast.promise(promise, {
      loading: t("updating"),
      success: t("updated"),
      error: (error) => error.message || t("updateFailed"),
    });
    promise.then(() => closeEdit());
  };

  const isExpense = transaction.type === "expense";

  const wrapperClasses =
    variant === "card"
      ? "flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
      : "flex items-center justify-between border-b pb-4 last:border-0 last:pb-0";

  return (
    <div className={cn(wrapperClasses, className)}>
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
            <span>{formatDate(new Date(transaction.createdAt), dateFormat)}</span>
            {transaction.source && (
              <>
                <span>•</span>
                <span className="capitalize">{transaction.source}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <Activity mode={actions ? "visible" : "hidden"}>
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <div className="text-right">
            <p className={cn("font-semibold text-lg", isExpense ? "text-destructive" : "text-green-500")}>
              {isExpense ? "-" : "+"}
              {money(transaction.amount, currency)}
            </p>
          </div>
          <Dialog
            open={isEditing}
            onOpenChange={(open) => {
              if (!open) closeEdit();
              else openEdit();
            }}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-muted-foreground hover:text-primary"
                aria-label={tc("edit")}
                disabled={updateTransaction.isPending && isEditing}>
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
                  <label className="text-sm font-medium text-foreground" htmlFor={`amount-${transaction.id}`}>
                    {tc("amount")}
                  </label>
                  <Input id={`amount-${transaction.id}`} type="number" step="0.01" {...editForm.register("amount", { valueAsNumber: true })} />
                  {editForm.formState.errors.amount && <p className="text-sm text-destructive">{editForm.formState.errors.amount.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor={`description-${transaction.id}`}>
                    {t("description")}
                  </label>
                  <Input id={`description-${transaction.id}`} placeholder={tc("optional")} {...editForm.register("description")} />
                  {editForm.formState.errors.description && (
                    <p className="text-sm text-destructive">{editForm.formState.errors.description.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor={`category-${transaction.id}`}>
                    {t("category")}
                  </label>
                  <Select value={editForm.watch("categoryId") ?? "none"} onValueChange={(value) => editForm.setValue("categoryId", value)}>
                    <SelectTrigger id={`category-${transaction.id}`} className="w-full">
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
                  {editForm.formState.errors.categoryId && <p className="text-sm text-destructive">{editForm.formState.errors.categoryId.message}</p>}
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
                  {updateTransaction.isPending && isEditing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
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
                disabled={isDeleting && deleteTransaction.isPending}>
                {isDeleting && deleteTransaction.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {tc("delete")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Activity>
    </div>
  );
}
