"use client";

import React, { useState } from "react";
import { useUserProfile, useUpdateProfile, useDeleteAccount } from "@/queries/use-user-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { User, Mail, DollarSign, Key, Trash2, Save, Copy, Check, Loader2, AlertTriangle } from "lucide-react";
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
import { CURRENCIES } from "@/lib/currencies";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

export default function SettingsPage() {
  const { data: user, isLoading } = useUserProfile();
  const updateProfile = useUpdateProfile();
  const deleteAccount = useDeleteAccount();

  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("");
  const [tokenCopied, setTokenCopied] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  React.useEffect(() => {
    if (user) {
      setName(user.name);
      setCurrency(user.currency || "USD");
    }
  }, [user]);

  const handleSaveProfile = () => {
    const updates: { name?: string; currency?: string } = {};

    if (name !== user?.name && name.trim()) {
      updates.name = name;
    }

    if (currency !== user?.currency) {
      updates.currency = currency;
    }

    if (Object.keys(updates).length === 0) {
      toast.info("No changes to save");
      return;
    }

    toast.promise(authClient.updateUser(updates), {
      loading: "Updating profile...",
      success: "Profile updated successfully!",
      error: "Failed to update profile",
    });
  };

  const handleCopyToken = async () => {
    if (user?.token) {
      await navigator.clipboard.writeText(user.token);
      setTokenCopied(true);
      toast.success("Token copied to clipboard!");
      setTimeout(() => setTokenCopied(false), 2000);
    }
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error('Please type "DELETE" to confirm');
      return;
    }

    toast.promise(deleteAccount.mutateAsync(), {
      loading: "Deleting account...",
      success: "Account deleted successfully",
      error: "Failed to delete account",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-4 md:p-8 space-y-8">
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

        <div className="space-y-6">
          {/* Email (Read-only) */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email
            </Label>
            <Input id="email" type="email" value={user?.email || ""} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Name
            </Label>
            <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
          </div>

          {/* Currency */}
          <div className="space-y-2">
            <Label htmlFor="currency" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Currency
            </Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="currency" className="w-full">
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
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSaveProfile} disabled={updateProfile.isPending} className="gap-2">
              {updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </Button>
          </div>
        </div>
      </section>

      {/* API Token Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Key className="w-5 h-5" />
            API Token
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Use this token to connect your Telegram account</p>
        </div>

        <Separator />

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token">Your API Token</Label>
            <div className="flex gap-2">
              <Input id="token" type="text" value={user?.token || "No token available"} readOnly className="font-mono bg-muted" />
              <Button variant="outline" size="icon" onClick={handleCopyToken} disabled={!user?.token} className="shrink-0">
                {tokenCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Keep this token private. It allows access to your account.</p>
          </div>

          {user?.telegramChatId && (
            <div className="p-4 rounded-lg bg-muted/50 border space-y-2">
              <p className="text-sm font-medium">Telegram Connection</p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  <span className="font-medium">Username:</span> {user.telegramUsername || "N/A"}
                </p>
                <p>
                  <span className="font-medium">Name:</span> {user.telegramFirstName} {user.telegramLastName || ""}
                </p>
              </div>
            </div>
          )}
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
