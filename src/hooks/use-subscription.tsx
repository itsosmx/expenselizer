"use client";
import { SubscriptionContext } from "@/components/providers/subscription.provider";
import { IPricingPlanProps, isFeatureUsageExceeded } from "@/lib/pricing";
import React from "react";

export default function useSubscription() {
  const context = React.useContext(SubscriptionContext);

  function hasAccess(feature: IPricingPlanProps["features"][number]["id"], currentUsage?: number): boolean {
    console.log({
      feature,
      currentUsage,
      productId: context?.product_id,
      exceeded: isFeatureUsageExceeded(context.product_id, feature, currentUsage),
    });
    return !isFeatureUsageExceeded(context.product_id, feature, currentUsage);
  }

  return {
    subscription: context,
    hasAccess,
  };
}
