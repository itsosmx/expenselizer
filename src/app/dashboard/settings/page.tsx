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
import { CURRENCIES } from "@/lib/currencies";
import { cn } from "@/lib/utils";
import { authClient, useSession } from "@/lib/auth-client";
import { useDeleteAccount, useDeleteConnection, useUserConnections } from "@/queries/user.query";

const profileSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }).max(100, { message: "Name is too long" }),
  currency: z.string().min(3, { message: "Please select a currency" }),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const deleteAccount = useDeleteAccount();
  const deleteConnection = useDeleteConnection();
  const [tokenCopied, setTokenCopied] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [removingConnectionId, setRemovingConnectionId] = useState<string | null>(null);
  const { data: session, isPending: isPendingSession, refetch } = useSession();
  const { data: connections, isPending: connectionsPending } = useUserConnections();
  const hasConnections = !!connections?.length;

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: session?.user?.name || "",
      currency: session?.user?.currency || "USD",
    },
  });

  React.useEffect(() => {
    if (session?.user) {
      form.reset({
        name: session.user.name || "",
        currency: session.user.currency || "USD",
      });
    }
  }, [session, form]);

  async function onSubmit(data: ProfileValues) {
    const updates: { name?: string; currency?: string } = {};

    if (data.name !== session?.user?.name) {
      updates.name = data.name;
    }

    if (data.currency !== session?.user?.currency) {
      updates.currency = data.currency;
    }

    if (Object.keys(updates).length === 0) {
      toast.info("No changes to save");
      return;
    }

    setIsUpdating(true);
    toast.promise(
      authClient.updateUser(updates).then(() => {
        refetch();
        setIsUpdating(false);
      }),
      {
        loading: "Updating profile...",
        success: "Profile updated successfully!",
        error: () => {
          setIsUpdating(false);
          return "Failed to update profile";
        },
      }
    );
  }

  const handleCopyToken = async () => {
    if (session?.user?.token) {
      await navigator.clipboard.writeText(session.user.token);
      setTokenCopied(true);
      toast.success("Token copied to clipboard!");
      setTimeout(() => setTokenCopied(false), 2000);
    }
  };

  const handleDeleteConnection = (connectionId: string) => {
    setRemovingConnectionId(connectionId);
    const mutation = deleteConnection.mutateAsync(connectionId);

    toast.promise(mutation, {
      loading: "Disconnecting account...",
      success: "Connection removed",
      error: "Failed to remove connection",
    });

    mutation.finally(() => setRemovingConnectionId(null));
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error('Please type "DELETE" to confirm');
      return;
    }

    toast.promise(deleteAccount.mutateAsync(), {
      loading: "Deleting account...",
      success: () => {
        globalThis.location.href = "/";
        return "Account deleted successfully";
      },
      error: "Failed to delete account",
    });
  };

  if (isPendingSession) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container  mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account settings and preferences</p>
      </div>

      {/* Profile Settings Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile Information
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Update your personal information</p>
        </div>

        <Separator />

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup>
            {/* Email (Read-only) */}
            <Field>
              <FieldLabel htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </FieldLabel>
              <Input id="email" type="email" value={session?.user?.email || ""} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </Field>

            {/* Name */}
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-name" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Name
                  </FieldLabel>
                  <Input {...field} id="form-name" aria-invalid={fieldState.invalid} placeholder="Enter your name" autoComplete="name" />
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
                    Currency
                  </FieldLabel>
                  <Select key={field.value} value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="form-currency" className="w-full" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((curr) => (
                        <SelectItem key={curr.value} value={curr.value}>
                          {curr.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">This will be used for displaying your expenses</p>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/* Save Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isUpdating || !form.formState.isDirty} className="gap-2">
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </Button>
            </div>
          </FieldGroup>
        </form>
      </section>

      {/* Connection Token Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Key className="w-5 h-5" />
            Connection Token
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Use this connection token to link your Telegram account</p>
        </div>

        <Separator />

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token">Your Connection Token</Label>
            <div className="flex gap-2">
              <Input id="token" type="text" value={session?.user?.token || "No token available"} readOnly className="font-mono bg-muted" />
              <Button variant="outline" size="icon" onClick={handleCopyToken} disabled={!session?.user?.token} className="shrink-0">
                {tokenCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Keep this token private. It allows access to your account.</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Plug className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">Connections</p>
              {connectionsPending && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            </div>

            {connectionsPending ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground rounded-lg border border-dashed p-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading connections...</span>
              </div>
            ) : !hasConnections ? (
              <div className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground bg-muted/30">
                No connections yet. Use the token above with the Telegram bot to link your account.
              </div>
            ) : (
              <div className="space-y-3">
                {connections?.map((connection) => (
                  <div key={connection.id} className="flex items-center justify-between rounded-lg border bg-muted/50 p-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold capitalize">{connection.provider}</span>
                        <span className="text-xs text-muted-foreground">ID: {connection.providerId}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Username: {connection.providerUsername || "N/A"}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteConnection(connection.id)}
                      disabled={removingConnectionId === connection.id || deleteConnection.isPending}
                      className="gap-2 text-destructive hover:text-destructive">
                      {removingConnectionId === connection.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unplug className="w-4 h-4" />}
                      Disconnect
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
            Danger Zone
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Irreversible actions that will permanently affect your account</p>
        </div>

        <Separator />

        <div className="p-6 rounded-lg border border-destructive/50 bg-destructive/5 space-y-4">
          <div>
            <h3 className="font-semibold text-destructive">Delete Account</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Once you delete your account, there is no going back. All your data including expenses, categories, and settings will be permanently
              deleted.
            </p>
          </div>
          <Button variant="destructive" onClick={() => setShowDeleteDialog(true)} className="gap-2">
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Are you absolutely sure?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>This action cannot be undone. This will permanently delete your account and remove all your data from our servers.</p>
              <div className="space-y-2">
                <Label htmlFor="delete-confirmation">
                  Type <span className="font-bold">DELETE</span> to confirm
                </Label>
                <Input
                  id="delete-confirmation"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="DELETE"
                  className="font-mono"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmation("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleteConfirmation !== "DELETE" || deleteAccount.isPending}
              className={cn("bg-destructive text-destructive-foreground hover:bg-destructive/90", deleteAccount.isPending && "opacity-50")}>
              {deleteAccount.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
