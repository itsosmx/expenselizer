import { SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

export default function DashboardLayout({
  children,
  sidebar,
}: // header,
{
  children: React.ReactNode;
  sidebar: React.ReactNode;
  // header: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      {sidebar}
      <main className="flex-1 min-h-screen h-screen">
        {/* {header} */}
        {children}
      </main>
    </SidebarProvider>
  );
}
