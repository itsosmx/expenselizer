"use client";
import { CheckCircle2, Tag, XIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { PricingPlans } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useAdaptivePricingQuery, useBillingExchangeRatesQuery } from "@/queries/billing.query";
import { Skeleton } from "../ui/skeleton";
import { useLocale, useTranslations } from "next-intl";
import { SALE_PERCENTAGE } from "@/lib/constants";
import { trackCTAClick } from "@/lib/analytics";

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

export default function PricingCardsPublic() {
  const t = useTranslations("pricing");
  const { data: exchangeRates, isPending } = useBillingExchangeRatesQuery();
  const { data: adaptivePricing, isPending: isAdaptivePricingPending } = useAdaptivePricingQuery(exchangeRates?.localCurrency || "USD");
  const locale = useLocale();

  const formatPrice = (productId: string, sale: boolean = false) => {
    if (isPending || isAdaptivePricingPending) return "...";
    let amount = adaptivePricing?.[productId] || 0;

    if (sale) amount = getSalePrice(amount);

    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { style: "currency", currency: exchangeRates?.localCurrency || "USD" }).format(
      amount / 100,
    );
  };

  const getSalePrice = (amount: number) => (SALE_PERCENTAGE !== 0 ? amount * (1 - SALE_PERCENTAGE / 100) : amount);

  const publicFeatures = t.raw("publicFeatures") as string[];
  const proPlan = PricingPlans.find((p) => p.id === "pro");

  return (
    <section id="pricing" className="py-24 px-6 relative overflow-hidden">
      {/* Background Mesh */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />

      <div className="container mx-auto max-w-5xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              {t.rich("publicTitle", {
                br: () => <br />,
                highlight: (chunks) => <span className="text-primary">{chunks}</span>,
              })}
            </h2>
            <p className="text-lg text-muted-foreground">{t("publicSubtitle")}</p>

            <div className="flex flex-col gap-4">
              {publicFeatures.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-foreground/80">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Card Concept */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl blur-2xl opacity-20 transform rotate-6 scale-105" />
            <div className="relative bg-background/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-xl font-medium text-muted-foreground">{t("premiumAccess")}</h3>
                  <div className="mt-2 flex flex-col">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-foreground">{t("freeTrialLabel")}</span>
                      <span className="text-sm font-medium text-muted-foreground">{t("trialPeriod")}</span>
                    </div>
                    {proPlan && !isPending && (
                      <span className="text-sm text-muted-foreground mt-1">
                        {t("startFreeThen", { price: formatPrice(proPlan.prices.month.productId, true) })}
                      </span>
                    )}
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">{t("recommended")}</div>
              </div>

              <p className="text-sm text-muted-foreground mb-8">{t("publicDescription")}</p>

              <Link href="/signup" onClick={() => trackCTAClick("start_free_trial", "Start Free Trial", "pricing_public")}>
                <Button className="w-full py-6 text-lg rounded-xl shadow-lg hover:shadow-primary/25 transition-all outline-none ring-0">
                  {t("startFreeTrial")}
                </Button>
              </Link>
              <p className="mt-4 text-xs text-center text-muted-foreground">{t("cancelAnytime")}</p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {PricingPlans.map((plan) => (
            <div
              key={plan.id}
              className={cn("relative rounded-3xl border bg-background/70 p-6 shadow-sm backdrop-blur-sm grid", {
                "border-primary/40 shadow-primary/10": plan.isPopular,
                "border-white/10": !plan.isPopular,
              })}>
              {plan.isPopular ? (
                <div className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/30 ring-2 ring-primary/20 animate-pulse">
                  {t("mostPopular")}
                </div>
              ) : null}

              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{t(`plan.${plan.id}`)}</h3>
                  <p className="text-sm text-muted-foreground">{t("freeTrialBadge")}</p>
                  {SALE_PERCENTAGE !== 0 && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-semibold text-orange-500">
                      <Tag className="h-3 w-3" />
                      {SALE_PERCENTAGE}% OFF
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">
                    {isPending ? (
                      <Skeleton className="h-[30px] w-[100px]" />
                    ) : (
                      <span className="flex flex-col items-end gap-0.5">
                        {SALE_PERCENTAGE !== 0 && (
                          <span className="text-sm font-normal text-red-500 line-through">{formatPrice(plan.prices.month.productId)}</span>
                        )}
                        {formatPrice(plan.prices.month.productId, true)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{t("perMonth")}</div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => {
                  const { name, description } = getTranslatedFeature(t, feature, plan.id);
                  return (
                    <div key={feature.id} className="flex items-start gap-3">
                      <div
                        className={cn("mt-0.5 flex h-6 w-6 items-center justify-center rounded-full", {
                          "bg-green-500/15 text-green-500": !!feature.value,
                          "bg-muted text-muted-foreground": !feature.value,
                        })}>
                        {feature.value ? <CheckCircle2 className="h-4 w-4" /> : <XIcon className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{name}</p>
                        <p className="text-xs text-muted-foreground">{description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <Link href="/signup" onClick={() => trackCTAClick("start_free_trial_btn", `${plan.id}_plan`, "pricing_public")}>
                  <Button className="w-full" variant={plan.isPopular ? "default" : "outline"}>
                    {t("startFreeTrialBtn")}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
