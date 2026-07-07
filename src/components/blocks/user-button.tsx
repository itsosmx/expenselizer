"use client";

import React from "react";
import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";
import { LogOut, Settings, CreditCard, User, ChartPieIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import LocaleSwitcher from "./locale-switcher";
import { useTranslations } from "next-intl";
import { trackSignOut, trackSelectContent } from "@/lib/analytics";

export default function UserButton({ extended, side }: { extended?: boolean; side?: "left" | "right" | "top" | "bottom" }) {
  const { data: session, isPending } = useSession();
  const t = useTranslations("dashboard.userMenu");

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSignOut = async () => {
    trackSignOut({ location: "user_button" });
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/signin";
        },
      },
    });
  };

  if (isPending) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-4 w-24 hidden md:block" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/signin" onClick={() => trackSelectContent({ content_type: "user_menu", item_id: "sign_in", location: "user_button" })}>
            {t("signIn")}
          </Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/signup" onClick={() => trackSelectContent({ content_type: "user_menu", item_id: "get_started", location: "user_button" })}>
            {t("getStarted")}
          </Link>
        </Button>
      </div>
    );
  }

  const user = session.user;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div
          className={cn("relative gap-2 flex items-center justify-start hover:bg-accent text-accent-foreground rounded-md cursor-pointer", {
            "p-1 px-4": extended,
          })}>
          <Avatar className="size-8">
            <AvatarImage src={user.image || undefined} alt={user.name || "User"} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          {extended && <span className="text-sm font-medium hidden md:inline-block">{user.name || "User"}</span>}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56" side={side || "right"}>
        <DropdownMenuLabel>
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.image || undefined} alt={user.name || "User"} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-[10px] leading-none text-muted-foreground">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href="/dashboard"
            className="cursor-pointer"
            onClick={() => trackSelectContent({ content_type: "user_menu", item_id: "dashboard", location: "user_button" })}>
            <ChartPieIcon className="mr-2 h-4 w-4" />
            {t("dashboard")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            href="/dashboard/settings"
            className="cursor-pointer"
            onClick={() => trackSelectContent({ content_type: "user_menu", item_id: "settings", location: "user_button" })}>
            <Settings className="mr-2 h-4 w-4" />
            {t("settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            href="/dashboard/billing"
            className="cursor-pointer"
            onClick={() => trackSelectContent({ content_type: "user_menu", item_id: "billing", location: "user_button" })}>
            <CreditCard className="mr-2 h-4 w-4" />
            {t("billing")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <LocaleSwitcher variant="submenu" />
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          {t("signOut")}
        </DropdownMenuItem>
        {process.env.NODE_ENV === "development" && (
          <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user.id)} className="cursor-pointer">
            <span>{user.id}</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
