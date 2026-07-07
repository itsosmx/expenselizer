"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cloneElement, useEffect, useMemo } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  BanknoteIcon,
  BoxesIcon,
  LayoutDashboardIcon,
  MailCheckIcon,
  PieChartIcon,
  PlusIcon,
  ReceiptIcon,
  SendIcon,
  SettingsIcon,
  WalletIcon,
} from "lucide-react";
import UserButton from "@/components/blocks/user-button";
import LocaleSwitcher from "@/components/blocks/locale-switcher";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { trackSelectContent, trackCTAClick } from "@/lib/analytics";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile, setOpen, state: sidebarState } = useSidebar();
  const t = useTranslations("dashboard.sidebar");

  const itemGroups = useMemo(
    () => [
      {
        label: t("main"),
        items: [
          { name: t("addExpense"), path: "/dashboard/expenses/new", icon: <PlusIcon /> },
          { name: t("dashboard"), path: "/dashboard", icon: <LayoutDashboardIcon /> },
          { name: t("analytics"), path: "/dashboard/analytics", icon: <PieChartIcon /> },
          { name: t("transactions"), path: "/dashboard/transactions", icon: <ReceiptIcon /> },
          { name: t("categories"), path: "/dashboard/category", icon: <BoxesIcon /> },
        ],
      },
      {
        label: t("account"),
        items: [
          { name: t("settings"), path: "/dashboard/settings", icon: <SettingsIcon /> },
          { name: t("billing"), path: "/dashboard/billing", icon: <BanknoteIcon /> },
        ],
      },
    ],
    [t],
  );

  useEffect(() => {
    if (isMobile) {
      setOpen(true);
    }
  }, [isMobile, setOpenMobile, setOpen]);

  const locale = useLocale();

  return (
    <Sidebar side={locale === "ar" ? "right" : "left"} collapsible="icon">
      <SidebarContent>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <div className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground flex space-x-2 items-center">
                <Link
                  href="/"
                  className={cn("hidden aspect-square size-8 items-center justify-center rounded-sm bg-primary text-primary-foreground", {
                    flex: sidebarState !== "collapsed",
                  })}>
                  <WalletIcon />
                </Link>
                <div
                  className={cn("flex-1 text-xs leading-tight hidden", {
                    grid: sidebarState !== "collapsed",
                  })}>
                  <span className="truncate font-bold text-lg">{t("brand")}</span>
                </div>
                <SidebarTrigger />
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        {itemGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="uppercase">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      isActive={pathname === item.path}
                      asChild
                      className="data-active:bg-primary data-active:text-primary-foreground">
                      <Link
                        href={item.path}
                        onClick={() => trackSelectContent({ content_type: "sidebar_nav", item_id: item.path, location: "sidebar" })}>
                        {cloneElement(item.icon)}
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link
                  href="https://forms.gle/sHcWfiiCZKwD226q7"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCTAClick("feedback", "Feedback", "sidebar")}>
                  <MailCheckIcon />
                  <span className="truncate">{t("feedback")}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link
                  href="https://t.me/Expenselizerbot?start=link"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCTAClick("open_telegram_bot", "Open Telegram Bot", "sidebar")}>
                  <SendIcon />
                  <span className="truncate">{t("bot")}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <div className={cn("px-2 pb-2", { hidden: sidebarState === "collapsed" })}>
            <LocaleSwitcher variant="select" />
          </div>
          <UserButton extended={sidebarState !== "collapsed"} />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
