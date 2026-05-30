"use client";
import { PricingPlans } from "@/lib/pricing";
import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useBillingExchangeRatesQuery, useChangeSubscriptionPlan, useCreateCheckoutSession, useCurrentSubscription } from "@/queries/billing.query";
import { Check, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { SubscriptionStatus } from "@/types/billing.type";
import { Spinner } from "../ui/spinner";
import { useQueryClient } from "@tanstack/react-query";

export default function PricingCards() {
  const [billingCycle, setBillingCycle] = React.useState<"month" | "year">("month");
  const { mutateAsync: createCheckoutSession } = useCreateCheckoutSession();
  const { data: session } = useSession();
  const { mutateAsync: changeSubscriptionPlan, isPending: isPendingChangePlan } = useChangeSubscriptionPlan();
  const { data: currentSubscription, isPending: isPendingSubscription } = useCurrentSubscription();
  const { data: exchangeRates } = useBillingExchangeRatesQuery();

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: exchangeRates?.localCurrency || "USD" }).format(
      exchangeRates ? amount * Math.ceil(exchangeRates.rates[exchangeRates.localCurrency?.toLowerCase()] || 1) : amount,
    );

  const queryClient = useQueryClient();

  async function handleCheckout(planId: string) {
    try {
      const productId = PricingPlans.find((plan) => plan.id === planId)?.prices[billingCycle].productId;
      if (!productId) {
        toast.error("Invalid plan selected.");
        return;
      }
      const isSubscribed = currentSubscription?.data?.status === SubscriptionStatus.Active;

      if (isSubscribed) {
        toast.promise(changeSubscriptionPlan(productId), {
          loading: "Changing subscription plan...",
          success: () => {
            queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
            return "Subscription plan changed successfully, please wait a moment before the changes take effect.";
          },
          error: "Failed to change subscription plan.",
        });
        return;
      }

      toast.promise(createCheckoutSession(productId), {
        loading: "Creating checkout session...",
        success: (response) => {
          if (response.url) {
            toast.loading("Redirecting to checkout...");
            globalThis.location.href = response.url;
          }
          return "Redirecting to checkout...";
        },
        error: "Failed to create checkout session.",
      });
    } catch (error) {
      console.error("Error during checkout:", error);
      toast.error("An error occurred during checkout. Please try again.");
    }
  }

  function ActionButton({ plan }: { plan: (typeof PricingPlans)[number] }) {
    const isSubscribedToPlan = currentSubscription?.data?.product_id === plan.prices[billingCycle].productId && currentSubscription?.data?.status === SubscriptionStatus.Active;
    const isSubscribed = currentSubscription?.data?.status === SubscriptionStatus.Active;
    let displayText = "Subscribe Now";
    if (isSubscribedToPlan) {
      displayText = "Current Plan";
    } else if (plan.prices[billingCycle].amount === 0) {
      displayText = "Get Started";
    } else if (isSubscribed && !isSubscribedToPlan) {
      if (plan.prices[billingCycle].amount > currentSubscription.data!.recurring_pre_tax_amount / 100) displayText = "Upgrade Now";
      else displayText = "Downgrade Now";
    }

    return (
      <Button
        disabled={isSubscribedToPlan || isPendingSubscription || !session || isPendingChangePlan}
        size="lg"
        className="w-full"
        variant={isSubscribedToPlan ? "outline" : "default"}
        onClick={() => handleCheckout(plan.id)}>
        {isPendingChangePlan && <Spinner className="mr-2" />}
        {displayText}
      </Button>
    );
  }

  return (
    <div className="space-y-8">
      {/* Billing Cycle Toggle */}
      <div className="flex items-center justify-center gap-4">
        <Button variant={billingCycle === "month" ? "default" : "outline"} onClick={() => setBillingCycle("month")} className="min-w-30">
          Monthly
        </Button>
        <Button variant={billingCycle === "year" ? "default" : "outline"} onClick={() => setBillingCycle("year")} className="min-w-30">
          Yearly
          <Badge variant="secondary" className="ml-2">
            Save 20%
          </Badge>
        </Button>
      </div>

      {/* Pricing Cards */}
      <div className="grid gap-6 lg:grid-cols-2" id="pricing">
        {PricingPlans.map((plan) => (
          <Card
            key={plan.id}
            className={cn("relative overflow-visible border-2 transition-all p-4 rounded-lg", {
              "border-primary bg-primary/10": plan.isPopular,
            })}>
            {plan.isPopular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="gap-1 px-3 py-1">
                  <Sparkles className="h-3 w-3" />
                  Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="mt-4">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-bold tracking-tight">
                    {billingCycle === "month" ? formatPrice(plan.prices.month.amount) : formatPrice(plan.prices.year.amount / 12)}
                  </span>
                  <span className="text-muted-foreground">/monthly</span>
                </div>
                {billingCycle === "year" && plan.prices.year.amount > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">{formatPrice(plan.prices.year.amount)}/month billed annually</p>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1">
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature.id} className="flex gap-3">
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                        feature.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                      )}>
                      {feature.value ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    </span>
                    <div className="flex-1">
                      <p className={cn("text-sm", !feature.value && "text-muted-foreground")}>{feature.name}</p>
                      {feature.description && <p className="mt-1 text-xs text-muted-foreground">{feature.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              <ActionButton plan={plan} />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
