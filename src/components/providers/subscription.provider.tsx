"use client";
import { useCurrentSubscription } from "@/queries/billing.query";
import React from "react";
import Loader from "../blocks/loader";
import { ISubscriptionProps, SubscriptionStatus } from "@/types/billing.type";
import PricingCards from "../blocks/pricing-cards";

const SubscriptionContext = React.createContext<ISubscriptionProps>({} as ISubscriptionProps);

export default function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = useCurrentSubscription();

  if (isPending) return <Loader />;
  if (data?.data?.status !== SubscriptionStatus.Active)
    return (
      <div className="max-w-3xl mx-auto my-16 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Choose Your Plan</h1>
          <p className="text-muted-foreground mb-6">Select a subscription plan to continue using all features.</p>
        </div>
        <PricingCards />
      </div>
    );
  return <SubscriptionContext.Provider value={data?.data!}>{children}</SubscriptionContext.Provider>;
}

export { SubscriptionContext };
