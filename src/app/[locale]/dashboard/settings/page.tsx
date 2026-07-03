"use client";

import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { User, Mail, DollarSign, Key, Trash2, Save, Copy, Check, Loader2, AlertTriangle, Plug, Unplug } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { getLocalizedCurrencies } from "@/lib/currencies";
import { cn } from "@/lib/utils";
import { authClient, useSession } from "@/lib/auth-client";
import { useDeleteAccount, useDeleteConnection, useUpdateUserProfile, useUserConnections } from "@/queries/user.query";
import PageHeader from "@/components/blocks/page-header";
import LocaleSwitcher from "@/components/blocks/locale-switcher";
import { useTranslations } from "next-intl";
import { trackSettingsUpdated, trackCopyToken, trackDeleteAccount } from "@/lib/analytics";

export default function SettingsPage() {
  const deleteAccount = useDeleteAccount();
  const deleteConnection = useDeleteConnection();
  const [tokenCopied, setTokenCopied] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [removingConnectionId, setRemovingConnectionId] = useState<string | null>(null);
  const { data: session, isPending: isPendingSession, refetch } = useSession();
  const { data: connections, isPending: connectionsPending } = useUserConnections();
  const { mutateAsync: updateUserProfile, isPending: isUpdating } = useUpdateUserProfile();
  const hasConnections = !!connections?.length;

  const t = useTranslations("dashboard.settings");
  const tc = useTranslations("dashboard.common");
  const locale = session?.user?.locale || "en";
  const localizedCurrencies = getLocalizedCurrencies(locale);

  const profileSchema = z.object({
    name: z
      .string()
      .min(1, { message: t("validation.nameRequired") })
      .max(100, { message: t("validation.nameTooLong") }),
    currency: z.string().min(3, { message: t("validation.selectCurrency") }),
  });

  type ProfileValues = z.infer<typeof profileSchema>;

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: session?.user?.name || "",
      currency: session?.user?.currency || "USD",
    },
  });

  async function onSubmit(data: ProfileValues) {
    trackSettingsUpdated("profile", { name: data.name, currency: data.currency });
    toast.promise(updateUserProfile(data), {
      loading: t("profile.updating"),
      success: (data) => {
        refetch();
        form.reset({
          name: data.name,
          currency: data.currency || "USD",
        });
        return t("profile.updated");
      },
      error: () => {
        return t("profile.updateFailed");
      },
    });
  }

  const handleCopyToken = async () => {
    if (session?.user?.token) {
      trackCopyToken({ location: "settings_page" });
      await navigator.clipboard.writeText(session.user.token);
      setTokenCopied(true);
      toast.success(t("connectionToken.copied"));
      setTimeout(() => setTokenCopied(false), 2000);
    }
  };

  const handleDeleteConnection = (connectionId: string) => {
    setRemovingConnectionId(connectionId);
    trackSettingsUpdated("disconnect_connection", { connection_id: connectionId });
    const mutation = deleteConnection.mutateAsync(connectionId);

    toast.promise(mutation, {
      loading: t("connectionToken.disconnecting"),
      success: t("connectionToken.disconnected"),
      error: t("connectionToken.disconnectFailed"),
    });

    mutation.finally(() => setRemovingConnectionId(null));
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error(t("dangerZone.typeDeleteConfirm", { delete: "DELETE" }));
      return;
    }

    trackDeleteAccount({ location: "settings_page" });
    toast.promise(deleteAccount.mutateAsync(), {
      loading: t("dangerZone.deleting"),
      success: () => {
        globalThis.location.href = "/";
        return t("dangerZone.deleted");
      },
      error: t("dangerZone.deleteFailed"),
    });
  };

  if (isPendingSession) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  async function handleUpdateUserLocale(locale: string): Promise<void> {
    try {
      if (locale === session?.user?.locale) return;
      await updateUserProfile({ locale });
      await refetch();
    } catch (error) {
      console.error("Failed to update user locale:", error);
    }
  }

  return (
    <div className="container  mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <PageHeader title={t("title")} description={t("description")} />
      {/* Profile Settings Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <User className="w-5 h-5" />
            {t("profile.title")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{t("profile.subtitle")}</p>
        </div>

        <Separator />

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup>
            {/* Email (Read-only) */}
            <Field>
              <FieldLabel htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {t("profile.emailReadOnly")}
              </FieldLabel>
              <Input id="email" type="email" value={session?.user?.email || ""} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">{t("profile.emailCannotChange")}</p>
            </Field>

            {/* Name */}
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-name" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {t("profile.name")}
                  </FieldLabel>
                  <Input {...field} id="form-name" aria-invalid={fieldState.invalid} placeholder={t("profile.name")} autoComplete="name" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/* Currency */}
            <Controller
              name="currency"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-currency" className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    {t("profile.currency")}
                  </FieldLabel>
                  <Select key={field.value} value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="form-currency" className="w-full" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder={t("profile.currency")} />
                    </SelectTrigger>
                    <SelectContent>
                      {localizedCurrencies.map((curr) => (
                        <SelectItem key={curr.value} value={curr.value}>
                          {curr.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">{t("profile.currencyDescription")}</p>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/* Save Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isUpdating || !form.formState.isDirty} className="gap-2">
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {t("profile.saveChanges")}
              </Button>
            </div>
          </FieldGroup>
        </form>

        <LocaleSwitcher variant="select" onChange={handleUpdateUserLocale} />
      </section>

      {/* Connection Token Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Key className="w-5 h-5" />
            {t("connectionToken.title")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{t("connectionToken.subtitle")}</p>
        </div>

        <Separator />

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token">{t("connectionToken.tokenLabel")}</Label>
            <div className="flex gap-2">
              <Input id="token" type="text" value={session?.user?.token || t("connectionToken.noToken")} readOnly className="font-mono bg-muted" />
              <Button variant="outline" size="icon" onClick={handleCopyToken} disabled={!session?.user?.token} className="shrink-0">
                {tokenCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t("connectionToken.tokenWarning")}</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Plug className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">{t("connectionToken.connections")}</p>
              {connectionsPending && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            </div>

            {connectionsPending ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground rounded-lg border border-dashed p-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t("connectionToken.loadingConnections")}</span>
              </div>
            ) : !hasConnections ? (
              <div className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground bg-muted/30">
                {t("connectionToken.noConnectionsDescription")}
              </div>
            ) : (
              <div className="space-y-3">
                {connections?.map((connection) => (
                  <div key={connection.id} className="flex items-center justify-between rounded-lg border bg-muted/50 p-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold capitalize">{connection.provider}</span>
                        <span className="text-xs text-muted-foreground">
                          {t("connectionToken.providerId")}: {connection.providerId}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {t("connectionToken.username")}: {connection.providerUsername || "N/A"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteConnection(connection.id)}
                      disabled={removingConnectionId === connection.id || deleteConnection.isPending}
                      className="gap-2 text-destructive hover:text-destructive">
                      {removingConnectionId === connection.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unplug className="w-4 h-4" />}
                      {t("connectionToken.disconnect")}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            {t("dangerZone.title")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{t("dangerZone.subtitle")}</p>
        </div>

        <Separator />

        <div className="p-6 rounded-lg border border-destructive/50 bg-destructive/5 space-y-4">
          <div>
            <h3 className="font-semibold text-destructive">{t("dangerZone.deleteAccountTitle")}</h3>
            <p className="text-sm text-muted-foreground mt-1">{t("dangerZone.deleteAccountDescription")}</p>
          </div>
          <Button variant="destructive" onClick={() => setShowDeleteDialog(true)} className="gap-2">
            <Trash2 className="w-4 h-4" />
            {t("dangerZone.deleteAccountBtn")}
          </Button>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              {t("dangerZone.deleteDialogTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>{t("dangerZone.deleteDialogDescription")}</p>
              <div className="space-y-2">
                <Label htmlFor="delete-confirmation">
                  {t.rich("dangerZone.typeDeleteConfirm", {
                    delete: (chunks) => <span className="font-bold">{chunks}</span>,
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </Label>
                <Input
                  id="delete-confirmation"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder={t("dangerZone.deletePlaceholder")}
                  className="font-mono"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmation("")}>{tc("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleteConfirmation !== "DELETE" || deleteAccount.isPending}
              className={cn("bg-destructive text-destructive-foreground hover:bg-destructive/90", deleteAccount.isPending && "opacity-50")}>
              {deleteAccount.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              {t("dangerZone.deleteAccountConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
