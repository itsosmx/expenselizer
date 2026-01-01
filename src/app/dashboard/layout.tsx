import { SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

export default function DashboardLayout({
  children,
  sidebar,
  newExpenseModal,
}: // header,
{
  children: React.ReactNode;
  sidebar: React.ReactNode;
  newExpenseModal: React.ReactNode;
  // header: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      {newExpenseModal}
      {sidebar}
      <main className="flex-1 min-h-screen h-screen">
        {/* {header} */}
        {children}
      </main>
    </SidebarProvider>
  );
}
