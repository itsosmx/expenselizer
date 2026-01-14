"use client";
import { useCurrentSubscription } from "@/queries/billing.query";
import React from "react";
import Loader from "../blocks/loader";
import { ISubscriptionProps } from "@/types/billing.type";

const SubscriptionContext = React.createContext<ISubscriptionProps>({} as ISubscriptionProps);

export default function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = useCurrentSubscription();

  console.log("SubscriptionProvider - data:", data);

  if (isPending) return <Loader />;
  return <SubscriptionContext.Provider value={data?.data!}>{children}</SubscriptionContext.Provider>;
}

export { SubscriptionContext };
