import CurrentSubscriptionPlan from "@/components/blocks/current-subscription-plan";
import PageHeader from "@/components/blocks/page-header";
import PricingCards from "@/components/blocks/pricing-cards";
import React from "react";

export default function BillingPage() {
  return (
    <div className="p-4 pb-40">
      <PageHeader title="Billing" description="Manage your subscription and billing information." />
      <CurrentSubscriptionPlan />
      <div className="mt-8 ">
        <PricingCards />
      </div>
    </div>
  );
}
