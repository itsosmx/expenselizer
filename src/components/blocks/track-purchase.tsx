"use client";

import { useEffect } from "react";
import { trackPurchase, trackMetaPurchase } from "@/lib/analytics";

interface ITrackPurchaseProps {
  transaction_id: string;
  value: number;
  currency: string;
  plan: string;
  interval: string;
  status: string;
}

export function TrackPurchase({ transaction_id, value, currency, plan, interval, status }: ITrackPurchaseProps) {
  useEffect(() => {
    trackPurchase({ transaction_id, value, currency, plan, interval, status });
    trackMetaPurchase({ value, currency, content_ids: [plan], content_type: "product", plan });
  }, [transaction_id, value, currency, plan, interval, status]);

  return null;
}
