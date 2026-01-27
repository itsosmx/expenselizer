"use client";
import { CheckCircle2, XIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { PricingPlans } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useBillingExchangeRatesQuery } from "@/queries/billing.query";
import { Skeleton } from "../ui/skeleton";

export default function PricingCardsPublic() {
  const { data: exchangeRates, isPending } = useBillingExchangeRatesQuery();

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: exchangeRates?.localCurrency }).format(
      exchangeRates ? amount * Math.ceil(exchangeRates.rates[exchangeRates.localCurrency?.toLowerCase()] || 1) : amount,
    );

  return (
    <section id="pricing" className="py-24 px-6 relative overflow-hidden">
      {/* Background Mesh */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />

      <div className="container mx-auto max-w-5xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Simple, Transparent, <br />
              <span className="text-primary">Empowering.</span>
            </h2>
            <p className="text-lg text-muted-foreground">Choose the plan that fits your financial velocity. Start for free, upgrade for power.</p>

            <div className="flex flex-col gap-4">
              {["Unlimited Transaction Logging", "Smart Categorization", "Monthly Reports", "Secure Cloud Storage"].map((item, i) => (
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
                  <h3 className="text-xl font-medium text-muted-foreground">Premium Access</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-foreground">Free</span>
                    <span className="text-sm font-medium text-muted-foreground">/ 7-day trial</span>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">Recommended</div>
              </div>

              <p className="text-sm text-muted-foreground mb-8">
                Unlock the full potential of Expenselizer with advanced analytics, unlimited history, and priority support.
              </p>

              <Link href="/signup">
                <Button className="w-full py-6 text-lg rounded-xl shadow-lg hover:shadow-primary/25 transition-all outline-none ring-0">
                  Start Free Trial
                </Button>
              </Link>
              <p className="mt-4 text-xs text-center text-muted-foreground">Cancel anytime.</p>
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
                <div className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow">
                  Most Popular
                </div>
              ) : null}

              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground">7-day free trial</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{isPending ? <Skeleton className="h-[30px] w-[100px]"></Skeleton> : formatPrice(plan.prices.month.amount)}</div>
                  <div className="text-xs text-muted-foreground">per month</div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature.id} className="flex items-start gap-3">
                    <div
                      className={cn("mt-0.5 flex h-6 w-6 items-center justify-center rounded-full", {
                        "bg-green-500/15 text-green-500": !!feature.value,
                        "bg-muted text-muted-foreground": !feature.value,
                      })}>
                      {feature.value ? <CheckCircle2 className="h-4 w-4" /> : <XIcon className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{feature.name}</p>
                      <p className="text-xs text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <Link href="/signup">
                  <Button className="w-full" variant={plan.isPopular ? "default" : "outline"}>
                    Start free trial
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
