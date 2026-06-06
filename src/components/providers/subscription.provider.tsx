"use client";
import { useCurrentSubscription } from "@/queries/billing.query";
import React from "react";
import { ISubscriptionProps, SubscriptionStatus } from "@/types/billing.type";

const SubscriptionContext = React.createContext<ISubscriptionProps>({} as ISubscriptionProps);

export default function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = useCurrentSubscription();

  if (isPending) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const value: ISubscriptionProps =
    data?.data?.status === SubscriptionStatus.Active
      ? data.data
      : ({ product_id: "" } as ISubscriptionProps);

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export { SubscriptionContext };
