import Onboarding from "@/components/blocks/onboarding";
import SubscriptionProvider from "@/components/providers/subscription.provider";
import { SidebarProvider } from "@/components/ui/sidebar";
import { constructMetadata } from "@/lib/metadata";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

export const metadata = constructMetadata({
  title: "Dashboard | Expenselizer",
  description: "View and manage your expenses, transactions, and reports.",
  noIndex: true,
});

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
