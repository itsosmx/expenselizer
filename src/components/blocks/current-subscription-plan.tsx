"use client";
import { PricingPlans } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useCancelSubscription, useCurrentSubscription, useReactivateSubscription } from "@/queries/billing.query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { ISubscriptionProps, SubscriptionStatus } from "@/types/billing.type";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, Clock3, CreditCard, PauseCircle, RefreshCcw, ShieldCheck } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Spinner } from "../ui/spinner";

export default function CurrentSubscriptionPlan() {
  const { data, isPending: isPendingCurrent } = useCurrentSubscription();
  const { mutateAsync: cancelSubscription, isPending: isPendingCancel } = useCancelSubscription();
  const { mutateAsync: reactivateSubscription, isPending: isPendingReactivate } = useReactivateSubscription();
  const queryClient = useQueryClient();

  const subscription = data?.data ?? null;

  const planMeta = React.useMemo(() => {
    if (!subscription) return null;

    const plan = PricingPlans.find(
      (pricingPlan) => pricingPlan.prices.month.productId === subscription.product_id || pricingPlan.prices.year.productId === subscription.product_id
    );

    if (!plan) return null;

    const cadence: "month" | "year" = plan.prices.year.productId === subscription.product_id ? "year" : "month";

    return {
      plan,
      cadence,
      priceAmount: plan.prices[cadence].amount,
    };
  }, [subscription]);

  const priceDisplay = formatCurrency(planMeta?.priceAmount ?? subscription?.recurring_pre_tax_amount ?? 0, subscription?.currency);
  const cadenceLabel = planMeta?.cadence === "year" ? "year" : "month";
  const nextBilling = formatDateSafe(subscription?.next_billing_date);
  const startedAt = formatDateSafe(subscription?.created_at);
  const lastBilling = formatDateSafe(subscription?.previous_billing_date);
  const statusBadge = getStatusBadge(subscription);

  const showCancelAction = subscription && !subscription.cancel_at_next_billing_date && subscription.status === SubscriptionStatus.Active;
  const showResumeAction = subscription && subscription.cancel_at_next_billing_date;

  async function handleCancelling() {
    if (!subscription) return;

    toast.promise(cancelSubscription(), {
      loading: "Cancelling your subscription...",
      success: () => {
        queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
        return "Your subscription has been cancelled.";
      },
      error: "Failed to cancel your subscription. Please try again.",
    });
  }

  async function handleResuming() {
    if (!subscription) return;

    toast.promise(reactivateSubscription(), {
      loading: "Resuming your subscription...",
      success: () => {
        queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
        return "Your subscription has been resumed.";
      },
      error: "Failed to resume your subscription. Please try again.",
    });
  }

  if (isPendingCurrent) {
    return (
      <div className="rounded-2xl border bg-card/60 p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-28 w-full" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <Empty className="border bg-card/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldCheck className="h-4 w-4" />
          </EmptyMedia>
          <EmptyTitle>No active subscription</EmptyTitle>
          <EmptyDescription>
            You have not started a plan yet. Choose a plan to unlock premium features and seamless billing reminders.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild size="sm">
            <a href="#pricing">Browse plans</a>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="rounded-2xl border bg-card/60 p-6 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Current plan</Badge>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            {subscription.cancel_at_next_billing_date && <Badge variant="outline">Cancels at renewal</Badge>}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-semibold">{priceDisplay}</span>
              <span className="text-sm text-muted-foreground">/ {cadenceLabel}</span>
            </div>
            <p className="text-sm text-muted-foreground">{planMeta?.plan.name ?? "Custom plan"}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {planMeta?.plan.features.slice(0, 3).map((feature) => (
              <div
                key={feature.id}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1 text-xs",
                  feature.value ? "border-primary/30 bg-primary/5 text-primary" : "text-muted-foreground"
                )}>
                <Check className="h-3.5 w-3.5" />
                <span>{feature.name}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            {subscription.cancel_at_next_billing_date
              ? nextBilling
                ? `Your plan remains active until ${nextBilling}.`
                : "Cancellation scheduled at the end of the current period."
              : nextBilling
              ? `Renews automatically on ${nextBilling}.`
              : "Next billing date is not available."}
          </p>
        </div>

        <div className="space-y-4 bg-background/60">
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoRow icon={<CalendarClock className="h-4 w-4" />} label="Next billing" value={nextBilling || "—"} />
            <InfoRow icon={<Clock3 className="h-4 w-4" />} label="Last billed" value={lastBilling || "—"} />
            <InfoRow icon={<ShieldCheck className="h-4 w-4" />} label="Status" value={statusBadge.label} />
            <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Payment method" value={subscription.payment_method_id || "Not added"} />
            <InfoRow icon={<RefreshCcw className="h-4 w-4" />} label="Billing cadence" value={cadenceLabel === "year" ? "Yearly" : "Monthly"} />
            <InfoRow icon={<CalendarClock className="h-4 w-4" />} label="Started" value={startedAt || "—"} />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            {showCancelAction && (
              <Button variant="destructive" className="w-full sm:w-auto" onClick={handleCancelling} disabled={isPendingCancel || isPendingReactivate}>
                {isPendingCancel ? <Spinner className="mr-2" /> : <PauseCircle className="mr-2 h-4 w-4" />}
                Cancel renewal
              </Button>
            )}

            {showResumeAction && (
              <Button variant="default" className="w-full sm:w-auto" onClick={handleResuming} disabled={isPendingCancel || isPendingReactivate}>
                {isPendingReactivate ? <Spinner className="mr-2" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
                Resume plan
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatCurrency(amount: number, currency?: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  } catch (error) {
    console.error("Error formatting currency:", error);
    return `$${(amount || 0).toFixed(2)}`;
  }
}

function formatDateSafe(dateInput?: string | null) {
  if (!dateInput) return "";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return format(parsed, "PPP");
}

function getStatusBadge(subscription: ISubscriptionProps | null) {
  if (!subscription) return { label: "Not active", variant: "secondary" as const };

  switch (subscription.status) {
    case SubscriptionStatus.Active:
      return { label: "Active", variant: "default" as const };
    case SubscriptionStatus.Pending:
      return { label: "Pending", variant: "secondary" as const };
    case SubscriptionStatus.OnHold:
      return { label: "On hold", variant: "secondary" as const };
    case SubscriptionStatus.Cancelled:
      return { label: "Cancelled", variant: "secondary" as const };
    case SubscriptionStatus.Failed:
      return { label: "Payment failed", variant: "destructive" as const };
    case SubscriptionStatus.Expired:
      return { label: "Expired", variant: "outline" as const };
    default:
      return { label: String(subscription.status || "Unknown"), variant: "secondary" as const };
  }
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-md border p-3">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm font-medium leading-tight text-foreground">{value}</p>
      </div>
    </div>
  );
}
