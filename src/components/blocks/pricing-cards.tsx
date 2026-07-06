"use client";
import { PricingPlans } from "@/lib/pricing";
import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  useAdaptivePricingQuery,
  useBillingExchangeRatesQuery,
  useChangeSubscriptionPlan,
  useCreateCheckoutSession,
  useCurrentSubscription,
} from "@/queries/billing.query";
import { Check, LoaderCircle, Sparkles, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { SubscriptionStatus } from "@/types/billing.type";
import { Spinner } from "../ui/spinner";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { SALE_PERCENTAGE } from "@/lib/constants";
import { trackBeginCheckout, trackBillingAction, trackSelectContent } from "@/lib/analytics";

function getTranslatedFeature(
  t: ReturnType<typeof useTranslations<"pricing">>,
  feature: (typeof PricingPlans)[number]["features"][number],
  planId: string,
) {
  const limit = typeof feature.value === "number" ? feature.value : undefined;

  if (feature.id === "history") {
    return {
      name: t(`features.${feature.id}.${planId === "basic" ? "nameBasic" : "namePro"}`),
      description: t(`features.${feature.id}.${planId === "basic" ? "descriptionBasic" : "descriptionPro"}`),
    };
  }

  if (feature.id === "expense_limit") {
    return {
      name: t(`features.${feature.id}.name`),
      description:
        planId === "basic" && limit !== undefined
          ? t(`features.${feature.id}.descriptionBasic`, { limit })
          : t(`features.${feature.id}.descriptionPro`),
    };
  }

  return {
    name: t(`features.${feature.id}.name`),
    description: limit !== undefined ? t(`features.${feature.id}.description`, { limit }) : t(`features.${feature.id}.description`),
  };
}

export default function PricingCards({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("pricing");
  const [billingCycle, setBillingCycle] = React.useState<"month" | "year">("month");
  const { mutateAsync: createCheckoutSession } = useCreateCheckoutSession();
  const { data: session } = useSession();
  const { mutateAsync: changeSubscriptionPlan, isPending: isPendingChangePlan } = useChangeSubscriptionPlan();
  const { data: currentSubscription, isPending: isPendingSubscription } = useCurrentSubscription();
  const { data: exchangeRates, isPending: isPendingExchangeRates } = useBillingExchangeRatesQuery();
  const { data: adaptivePricing, isPending: isPendingAdaptivePricing } = useAdaptivePricingQuery(exchangeRates?.localCurrency || "USD");

  const locale = useLocale();

  const formatPrice = (productId: string, { sale = false, annual = false }) => {
    if (isPendingExchangeRates || isPendingAdaptivePricing) {
      return "...";
    }

    let amount = adaptivePricing?.[productId] || 0;

    if (sale) amount = getSalePrice(amount);

    if (annual) {
      amount = amount / 12; // Convert annual price to monthly equivalent
    }

    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { style: "currency", currency: exchangeRates?.localCurrency ?? "USD" }).format(
      amount / 100,
    );
  };

  const getSalePrice = (amount: number) => (SALE_PERCENTAGE !== 0 ? amount * (1 - SALE_PERCENTAGE / 100) : amount);

  const queryClient = useQueryClient();

  async function handleCheckout(planId: string) {
    try {
      const productId = PricingPlans.find((plan) => plan.id === planId)?.prices[billingCycle].productId;
      if (!productId) {
        toast.error(t("invalidPlan"));
        return;
      }
      const isSubscribed = currentSubscription?.data?.status === SubscriptionStatus.Active;

      if (isSubscribed) {
        trackBillingAction({ action: "change_plan", plan: planId, location: "pricing_cards" });
        toast.promise(changeSubscriptionPlan(productId), {
          loading: t("changingPlan"),
          success: () => {
            queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
            return t("planChanged");
          },
          error: t("planChangeFailed"),
        });
        return;
      }

      trackBeginCheckout({ plan: planId, interval: billingCycle, location: "pricing_cards" });
      toast.promise(createCheckoutSession(productId), {
        loading: t("creatingCheckout"),
        success: (response) => {
          if (response.url) {
            toast.loading(t("redirectingCheckout"));
            globalThis.location.href = response.url;
          }
          return t("redirectingCheckout");
        },
        error: t("checkoutFailed"),
      });
    } catch (error) {
      toast.error(t("checkoutError"));
    }
  }

  function ActionButton({ plan }: { plan: (typeof PricingPlans)[number] }) {
    const isSubscribedToPlan =
      currentSubscription?.data?.product_id === plan.prices[billingCycle].productId &&
      currentSubscription?.data?.status === SubscriptionStatus.Active;
    const isSubscribed = currentSubscription?.data?.status === SubscriptionStatus.Active;
    let displayText = t("subscribeNow");
    if (isSubscribedToPlan) {
      displayText = t("currentPlan");
    } else if (plan.prices[billingCycle].amount === 0) {
      displayText = t("getStarted");
    } else if (isSubscribed && !isSubscribedToPlan) {
      if (plan.prices[billingCycle].amount > currentSubscription.data!.recurring_pre_tax_amount / 100) displayText = t("upgradeNow");
      else displayText = t("downgradeNow");
    }

    return (
      <Button
        disabled={isSubscribedToPlan || isPendingSubscription || !session || isPendingChangePlan}
        size={compact ? "default" : "lg"}
        className="w-full"
        variant={isSubscribedToPlan ? "outline" : "default"}
        onClick={() => handleCheckout(plan.id)}>
        {isPendingChangePlan && <Spinner className="mr-2" />}
        {displayText}
      </Button>
    );
  }

  return (
    <div className={cn("space-y-8", compact && "space-y-4")}>
      {/* Billing Cycle Toggle */}
      {!compact && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant={billingCycle === "month" ? "default" : "outline"}
            onClick={() => {
              trackSelectContent({ content_type: "billing_cycle", item_id: "month", location: "pricing_cards" });
              setBillingCycle("month");
            }}
            className="min-w-30">
            {t("monthly")}
          </Button>
          <Button
            variant={billingCycle === "year" ? "default" : "outline"}
            onClick={() => {
              trackSelectContent({ content_type: "billing_cycle", item_id: "year", location: "pricing_cards" });
              setBillingCycle("year");
            }}
            className="min-w-30">
            {t("yearly")}
            <Badge variant="secondary" className="ml-2">
              {t("savePercent")}
            </Badge>
          </Button>
        </div>
      )}

      {/* Pricing Cards */}
      <div className={cn("grid gap-6 lg:grid-cols-2", compact && "gap-4")} id="pricing">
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
                  {t("mostPopular")}
                </Badge>
              </div>
            )}
            <CardHeader className={cn("text-center", compact ? "pb-4" : "pb-8")}>
              <CardTitle className={cn(compact ? "text-lg" : "text-2xl")}>{t(`plan.${plan.id}`)}</CardTitle>
              {SALE_PERCENTAGE !== 0 && (
                <span className="inline-flex items-center justify-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-500">
                  <Tag className="h-3 w-3" />
                  {SALE_PERCENTAGE}% OFF — Limited time offer
                </span>
              )}
              <div className="mt-4">
                <div className="flex items-baseline justify-center gap-1">
                  <div className="flex flex-col items-center gap-0.5">
                    {SALE_PERCENTAGE !== 0 && (
                      <span className={cn("font-normal text-red-500 line-through", compact ? "text-base" : "text-xl")}>
                        {billingCycle === "month"
                          ? formatPrice(plan.prices.month.productId, {})
                          : formatPrice(plan.prices.year.productId, { annual: true })}
                      </span>
                    )}
                    <span className={cn("font-bold tracking-tight", compact ? "text-3xl" : "text-5xl")}>
                      {billingCycle === "month"
                        ? formatPrice(plan.prices.month.productId, { sale: true })
                        : formatPrice(plan.prices.year.productId, { sale: true, annual: true })}
                    </span>
                  </div>
                  <span className="text-muted-foreground">/{t("perMonth")}</span>
                </div>
                {billingCycle === "year" && plan.prices.year.amount > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">{t("billedAnnually", { price: formatPrice(plan.prices.year.productId, {}) })}</p>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1">
              <ul className={cn(compact ? "space-y-2" : "space-y-3")}>
                {plan.features.map((feature) => {
                  const { name, description } = getTranslatedFeature(t, feature, plan.id);
                  return (
                    <li key={feature.id} className="flex gap-3">
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                          feature.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                        )}>
                        {feature.value ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      </span>
                      <div className="flex-1">
                        <p className={cn("text-sm", !feature.value && "text-muted-foreground")}>{name}</p>
                        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
                      </div>
                    </li>
                  );
                })}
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
