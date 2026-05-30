import CurrentSubscriptionPlan from "@/components/blocks/current-subscription-plan";
import PageHeader from "@/components/blocks/page-header";
import PricingCards from "@/components/blocks/pricing-cards";
import React from "react";
import { getTranslations } from "next-intl/server";

export default async function BillingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.billing" });

  return (
    <div className="p-4 pb-40">
      <PageHeader title={t("title")} description={t("description")} />
      <CurrentSubscriptionPlan />
      <div className="mt-8 ">
        <PricingCards />
      </div>
    </div>
  );
}
