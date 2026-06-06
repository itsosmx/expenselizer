import SubscriptionProvider from "@/components/providers/subscription.provider";
import { SidebarProvider } from "@/components/ui/sidebar";
import { constructMetadata } from "@/lib/metadata";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("dashboard.title"),
    description: t("dashboard.description"),
    locale,
    path: "/dashboard",
    noIndex: true,
  });
}

export default async function DashboardLayout({
  children,
  sidebar,
  newExpenseModal,
}: {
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

  if (!session.user.onboardingCompleted) {
    return redirect("/onboarding");
  }

  return (
    <SubscriptionProvider>
      <SidebarProvider>
        {newExpenseModal}
        {sidebar}
        <main className="flex-1 min-h-screen h-screen">
          {children}
        </main>
      </SidebarProvider>
    </SubscriptionProvider>
  );
}
