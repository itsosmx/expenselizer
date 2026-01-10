"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cloneElement, useEffect } from "react";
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
import { BanknoteIcon, BoxesIcon, LayoutDashboardIcon, PieChartIcon, PlusIcon, ReceiptIcon, SettingsIcon } from "lucide-react";
import UserButton from "@/components/blocks/user-button";
import { cn } from "@/lib/utils";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const currentPath = pathname.slice(3);
  const { isMobile, toggleSidebar, setOpenMobile, setOpen, state: sidebarState } = useSidebar();

  useEffect(() => {
    if (isMobile) {
      setOpen(true);
    }
  }, [isMobile, setOpenMobile, setOpen]);

  
  return (
    <Sidebar collapsible="icon">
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
                  <span className="font-bold text-lg">E</span>
                </Link>
                <div
                  className={cn("flex-1 text-left text-xs leading-tight hidden", {
                    "grid": sidebarState !== "collapsed",
                  })}>
                  <span className="truncate font-bold text-lg">Expenselizer</span>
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
                    <SidebarMenuButton isActive={currentPath === item.path} asChild>
                      <Link
                        href={item.path}
                        className="flex items-center gap-2"
                        target={item.target || "_self"}
                        rel={item.target === "_blank" ? "noopener noreferrer" : undefined}>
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
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <UserButton extended={sidebarState !== "collapsed"} />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

const itemGroups: {
  label: string;
  items: {
    name: string;
    path: string;
    icon: React.ReactElement;
    target?: string;
  }[];
}[] = [
  {
    label: "main",
    items: [
      { name: "Add Expense", path: "/dashboard/expenses/new", icon: <PlusIcon /> },
      { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboardIcon /> },
      { name: "Analytics", path: "/dashboard/analytics", icon: <PieChartIcon /> },
      { name: "Transactions", path: "/dashboard/transactions", icon: <ReceiptIcon /> },
      { name: "Categories", path: "/dashboard/category", icon: <BoxesIcon /> },
    ],
  },
  {
    label: "account",
    items: [
      { name: "Settings", path: "/dashboard/settings", icon: <SettingsIcon /> },
      { name: "Billing", path: "/dashboard/billing", icon: <BanknoteIcon /> },
    ],
  },
];
