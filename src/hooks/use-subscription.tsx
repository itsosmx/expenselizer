"use client";
import { SubscriptionContext } from "@/components/providers/subscription.provider";
import { IPricingPlanProps, isFeatureUsageExceeded } from "@/lib/pricing";
import React from "react";

export default function useSubscription() {
  const context = React.useContext(SubscriptionContext);

  function hasAccess(feature: IPricingPlanProps["features"][number]["id"], currentUsage?: number): boolean {
    if (!context?.product_id) return false;
    return !isFeatureUsageExceeded(context.product_id, feature, currentUsage);
  }

  return {
    subscription: context,
    hasAccess,
  };
}
