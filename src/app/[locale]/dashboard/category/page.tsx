"use client";

import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Pencil, Plus, Sparkles, Tag, Trash2, X } from "lucide-react";
import PageHeader from "@/components/blocks/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from "@/queries/category.query";
import { ICreateCategoryProps } from "@/types/category.type";
import { toast } from "sonner";
import useSubscription from "@/hooks/use-subscription";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { trackCategoryCreated, trackCategoryEdited, trackCategoryDeleted, trackSelectContent } from "@/lib/analytics";

export default function CategoryPage() {
  const { hasAccess } = useSubscription();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const { data, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const updateCategory = useUpdateCategory();
  const t = useTranslations("dashboard.categories");
  const tc = useTranslations("dashboard.common");

  const categories = data?.data || [];

  const createCategorySchema = z.object({
    name: z.string().min(1, { message: t("categoryNameRequired") }).max(50, { message: t("categoryNameTooLong") }),
  });

  const form = useForm<ICreateCategoryProps>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: { name: "" },
  });

  const suggestedCategories = useMemo(() => ["Groceries", "Transport", "Dining", "Subscriptions", "Health", "Savings", "Travel"], []);

  const isCreating = createCategory.isPending;
  const isDeleting = deleteCategory.isPending && !!deleteId;
  const isUpdating = updateCategory.isPending && !!editingId;

  const handleCreate = (values: ICreateCategoryProps) => {
    trackCategoryCreated({ name: values.name, location: "category_page" });
    const promise = createCategory.mutateAsync(values);

    toast.promise(promise, {
      loading: t("creating"),
      success: t("created"),
      error: (error) => error.message || t("createFailed"),
    });

    promise.then(() => form.reset({ name: "" }));
  };

  const handleDelete = (categoryId: string, categoryName: string) => {
    setDeleteId(categoryId);
    trackCategoryDeleted({ name: categoryName, location: "category_page" });
    const promise = deleteCategory.mutateAsync(categoryId);

    toast.promise(promise, {
      loading: t("deleting"),
      success: t("removed", { name: categoryName }),
      error: (error) => error.message || t("deleteFailed"),
    });

    promise.finally(() => setDeleteId(null));
  };

  const startEditing = (id: string, currentName: string) => {
    setEditingId(id);
    setEditValue(currentName);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditValue("");
  };

  const handleUpdate = (categoryId: string) => {
    const parsed = createCategorySchema.safeParse({ name: editValue });
    if (!parsed.success) {
      toast.error(t("invalidName"));
      return;
    }

    trackCategoryEdited({ name: parsed.data.name, location: "category_page" });
    const promise = updateCategory.mutateAsync({ id: categoryId, data: parsed.data });

    toast.promise(promise, {
      loading: t("updating"),
      success: t("updated"),
      error: (error) => error.message || t("updateFailed"),
    });

    promise.then(() => cancelEditing());
  };

  return (
    <div className="space-y-8 p-4">
      <PageHeader title={t("title")} description={t("description")} />

      <div className="grid gap-6">
        <section className="rounded-2xl border bg-gradient-to-br from-muted/60 via-background to-background p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">{t("createTitle")}</h2>
              <p className="text-sm text-muted-foreground">{t("createSubtitle")}</p>
            </div>
          </div>

          <form onSubmit={form.handleSubmit(handleCreate)} className="mt-6 space-y-4">
            <Field>
              <FieldLabel htmlFor="name">{t("categoryName")}</FieldLabel>
              <FieldContent>
                <Input id="name" placeholder={t("categoryNamePlaceholder")} {...form.register("name")} disabled={isCreating} />
                <FieldError errors={[form.formState.errors.name]} />
                <FieldDescription>{t("nameDescription")}</FieldDescription>
              </FieldContent>
            </Field>

            <div className="flex flex-wrap gap-2">
              {suggestedCategories.map((item) => (
                <Badge
                  key={item}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => {
                    trackSelectContent({ content_type: "suggested_category", item_id: item, location: "category_page" });
                    form.setValue("name", item, { shouldValidate: true });
                  }}>
                  {item}
                </Badge>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">{t("clearNamesTip")}</p>
              <Button type="submit" disabled={isCreating || !hasAccess("categories", categories.length + 1)}>
                {isCreating ? <Spinner className="mr-2" /> : <Plus className="mr-2 h-4 w-4" />}
                {hasAccess("categories", categories.length + 1) ? t("addCategory") : t("upgradeToAddMore")}
              </Button>
            </div>
          </form>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Tag className="h-4 w-4" />
              <span>{t("countCategories", { count: categories.length })}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-xl border p-4">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                  <Skeleton className="mt-3 h-3 w-32" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Tag className="h-4 w-4" />
                </EmptyMedia>
                <EmptyTitle>{t("noCategoriesYet")}</EmptyTitle>
                <EmptyDescription>{t("addFirstCategory")}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button onClick={() => form.setFocus("name")}>{t("startWithName")}</Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((category) => (
                <div key={category.id} className="group rounded-xl border p-4 transition-colors hover:border-primary/50 hover:bg-accent/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 w-full">
                      {editingId === category.id ? (
                        <div className="flex items-center gap-2">
                          <Input value={editValue} onChange={(e) => setEditValue(e.target.value)} autoFocus className="h-9" disabled={isUpdating} />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-green-600 hover:text-green-700"
                            aria-label={tc("save")}
                            onClick={() => handleUpdate(category.id)}
                            disabled={isUpdating}>
                            {isUpdating ? <Spinner /> : <Check className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-muted-foreground"
                            aria-label={tc("cancel")}
                            onClick={cancelEditing}
                            disabled={isUpdating}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <p className="font-semibold leading-tight">{category.name}</p>
                            <p className="text-xs text-muted-foreground">{t("usedAcrossExpenses")}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 text-muted-foreground hover:text-primary"
                              aria-label={`${tc("edit")} ${category.name}`}
                              onClick={() => startEditing(category.id, category.name)}
                              disabled={isUpdating}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                                  aria-label={`${tc("delete")} ${category.name}`}
                                  disabled={isDeleting && deleteId === category.id}>
                                  {isDeleting && deleteId === category.id ? <Spinner /> : <Trash2 className="h-4 w-4" />}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("deleteConfirmTitle", { name: category.name })}</AlertDialogTitle>
                                  <AlertDialogDescription>{t("deleteConfirmDescription")}</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel disabled={isDeleting}>{tc("cancel")}</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => handleDelete(category.id, category.name)}
                                    disabled={isDeleting && deleteId === category.id}>
                                    {tc("delete")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
