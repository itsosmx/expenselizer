import Onboarding from "@/components/blocks/onboarding";
import SubscriptionProvider from "@/components/providers/subscription.provider";
import { SidebarProvider } from "@/components/ui/sidebar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

export default async function DashboardLayout({
  children,
  sidebar,
  newExpenseModal,
}: // header,
{
  children: React.ReactNode;
  sidebar: React.ReactNode;
  newExpenseModal: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return redirect("/signin");
  }

  return (
    <SubscriptionProvider>
      <SidebarProvider>
        {newExpenseModal}
        {sidebar}
        <main className="flex-1 min-h-screen h-screen">
          {/* {header} */}
          <Onboarding>{children}</Onboarding>
        </main>
      </SidebarProvider>
    </SubscriptionProvider>
  );
}
