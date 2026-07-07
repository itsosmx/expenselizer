"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { useLocale, useTranslations } from "next-intl";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

import { useUserConnections, useUpdateUserProfile, useUpdateOnboarding } from "@/queries/user.query";
import { useAdaptivePricingQuery, useBillingExchangeRatesQuery, useCreateCheckoutSession } from "@/queries/billing.query";
import { getLocalizedCurrencies } from "@/lib/currencies";
import { routing } from "@/i18n/routing";
import { PricingPlans } from "@/lib/pricing";

import { Copy, Check, Send, Globe, DollarSign, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { SALE_PERCENTAGE } from "@/lib/constants";
import { trackOnboardingStep, trackCopyToken, trackConnectBot, trackPlanSelected, trackBeginCheckout, trackSelectContent } from "@/lib/analytics";

interface IPreferencesForm {
  currency: string;
  locale: string;
}

export default function OnboardingWizard() {
  const { data: session, isPending: sessionPending, refetch: refetchSession } = useSession();
  const { data: connections, isPending: connectionsPending } = useUserConnections();
  const { mutateAsync: updateUserProfile } = useUpdateUserProfile();
  const { mutateAsync: updateOnboarding } = useUpdateOnboarding();
  const { mutateAsync: createCheckoutSession } = useCreateCheckoutSession();
  const { data: exchangeRates, isPending: exchangeRatesPending } = useBillingExchangeRatesQuery();
  const { data: adaptivePricing, isPending: adaptivePricingPending } = useAdaptivePricingQuery(exchangeRates?.localCurrency || "USD");

  const router = useRouter();
  const currentLocale = useLocale();
  const t = useTranslations("dashboard.onboarding");
  const tRoot = useTranslations();
  const tPricing = useTranslations("pricing");

  const localizedCurrencies = getLocalizedCurrencies(currentLocale);

  const [step, setStep] = React.useState(session?.user?.onboardingStep || 1);
  const [copied, setCopied] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [billingCycle, setBillingCycle] = React.useState<"month" | "year">("month");

  const formatPrice = (productId: string, { sale = false, annual = false }) => {
    if (adaptivePricingPending || exchangeRatesPending) return "...";
    let amount = adaptivePricing?.[productId] || 0;

    if (sale) amount = getSalePrice(amount);

    if (annual) {
      amount = amount / 12; // Convert annual price to monthly equivalent
    }

    return new Intl.NumberFormat(currentLocale === "ar" ? "ar-EG" : "en-US", { style: "currency", currency: exchangeRates?.localCurrency }).format(
      amount / 100,
    );
  };

  const getSalePrice = (amount: number) => (SALE_PERCENTAGE !== 0 ? amount * (1 - SALE_PERCENTAGE / 100) : amount);

  // Sync local step with server if session loads later
  React.useEffect(() => {
    if (session?.user?.onboardingStep && session.user.onboardingStep !== step) {
      setStep(session.user.onboardingStep);
    }
  }, [session?.user?.onboardingStep]);

  const preferencesSchema = React.useMemo(
    () =>
      z.object({
        currency: z.string().min(1),
        locale: z.string().min(1),
      }),
    [],
  );

  const preferencesForm = useForm<IPreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    values: {
      currency: session?.user?.currency || "EGP",
      locale: session?.user?.locale || currentLocale,
    },
  });

  // Update default values when session loads
  React.useEffect(() => {
    if (session?.user) {
      preferencesForm.setValue("currency", session.user.currency || "EGP");
      preferencesForm.setValue("locale", session.user.locale || currentLocale);
    }
  }, [session?.user, currentLocale, preferencesForm]);

  const isBotLinked = connections && connections.length > 0;

  const copyToken = async () => {
    if (session?.user?.token) {
      trackCopyToken({ location: "onboarding_step_2" });
      await navigator.clipboard.writeText(session.user.token);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleStep1Continue = async (data: IPreferencesForm) => {
    try {
      setIsSubmitting(true);
      trackOnboardingStep(1, "complete", { currency: data.currency, locale: data.locale });
      const updates: { currency?: string; locale?: string } = {};
      if (data.currency !== session?.user?.currency) updates.currency = data.currency;
      if (data.locale !== session?.user?.locale) updates.locale = data.locale;

      if (Object.keys(updates).length > 0) {
        await updateUserProfile(updates);
        await refetchSession();
        if (updates.locale && updates.locale !== currentLocale) {
          router.replace("/onboarding", { locale: updates.locale });
          return;
        }
      }

      await updateOnboarding({ onboardingStep: 2 });
      setStep(2);
    } catch {
      toast.error(t("preferencesUpdateFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep2Continue = async () => {
    try {
      setIsSubmitting(true);
      trackOnboardingStep(2, "complete");
      await updateOnboarding({ onboardingStep: 3 });
      setStep(3);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep3Back = async () => {
    try {
      setIsSubmitting(true);
      trackOnboardingStep(3, "start", { direction: "back" });
      await updateOnboarding({ onboardingStep: 2 });
      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteSetup = async (planId: string) => {
    try {
      setIsSubmitting(true);
      trackPlanSelected({ plan: planId, interval: billingCycle, location: "onboarding_step_3" });
      trackBeginCheckout({ plan: planId, interval: billingCycle, location: "onboarding_step_3" });

      const plan = PricingPlans.find((p) => p.id === planId);
      if (!plan) return;

      const productId = plan.prices[billingCycle].productId;
      const response = await createCheckoutSession(productId);
      if (response.completed) globalThis.location.href = "/dashboard";
      if (response.url) {
        globalThis.location.href = response.url;
      } else {
        toast.error(tPricing("checkoutError"));
      }
    } catch {
      toast.error(tPricing("checkoutError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { label: t("step.preferences"), value: 1 },
    { label: t("step.botSetup"), value: 2 },
    { label: t("step.choosePlan"), value: 3 },
  ];

  if (sessionPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-xl font-bold">{t("welcomeTitle")}</CardTitle>
          <CardDescription>{t("welcomeSubtitle")}</CardDescription>
        </CardHeader>

        {/* Step Indicator */}
        <div className="px-6 pb-4">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <React.Fragment key={s.value}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                      step >= s.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}>
                    {step > s.value ? <Check className="h-4 w-4" /> : s.value}
                  </div>
                  <span className={cn("text-xs font-medium", step >= s.value ? "text-foreground" : "text-muted-foreground")}>{s.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mb-5 flex-1 px-2">
                    <div className={cn("h-0.5 transition-colors", step > s.value ? "bg-primary" : "bg-muted")} />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <Separator />

        <CardContent className="p-6">
          {/* Step 1: Preferences */}
          {step === 1 && (
            <form onSubmit={preferencesForm.handleSubmit(handleStep1Continue)} className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-semibold">{t("preferencesTitle")}</h3>
                <p className="text-sm text-muted-foreground">{t("preferencesDescription")}</p>
              </div>

              <Controller
                name="locale"
                control={preferencesForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="onboarding-locale" className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      {t("languageLabel")}
                    </FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange} key={field.value}>
                      <SelectTrigger id="onboarding-locale">
                        <SelectValue placeholder={t("languageLabel")} />
                      </SelectTrigger>
                      <SelectContent>
                        {routing.locales.map((locale) => (
                          <SelectItem key={locale} value={locale}>
                            {tRoot(`locale.${locale}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="currency"
                control={preferencesForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="onboarding-currency" className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      {t("currencyLabel")}
                    </FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange} key={field.value}>
                      <SelectTrigger id="onboarding-currency">
                        <SelectValue placeholder={t("currencyLabel")} />
                      </SelectTrigger>
                      <SelectContent>
                        {localizedCurrencies.map((curr) => (
                          <SelectItem key={curr.value} value={curr.value}>
                            {curr.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <div className="pt-2">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {t("continue")}
                  <ChevronRight className="ml-2 h-4 w-4 rtl:rotate-180" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 2: Bot Setup */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-semibold">{t("botSetupTitle")}</h3>
                <p className="text-sm text-muted-foreground">{t("botSetupDescription")}</p>
              </div>

              <Alert>
                <AlertDescription className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <code className="flex-1 break-all rounded bg-muted px-3 py-2 font-mono text-sm">{session?.user?.token}</code>
                    <Button size="sm" variant="outline" onClick={copyToken} className="shrink-0">
                      {copied ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          {t("copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          {t("copy")}
                        </>
                      )}
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                {t("orSeparator")}
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button asChild className="w-full">
                <Link
                  href="https://t.me/Expenselizerbot?start=link"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackConnectBot({ location: "onboarding_step_2" })}>
                  <Send className="mr-2 h-4 w-4" />
                  {t("openTelegramBot")}
                </Link>
              </Button>

              {isBotLinked && (
                <div className="rounded-lg bg-green-50 p-3 text-center text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
                  {t("botLinkedSuccess")}
                </div>
              )}

              {!isBotLinked && !connectionsPending && <p className="text-center text-xs text-muted-foreground">{t("botSetupHelper")}</p>}

              {connectionsPending && <p className="text-center text-xs text-muted-foreground">{t("checkingConnection")}</p>}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)} disabled={isSubmitting}>
                  <ChevronLeft className="mr-2 h-4 w-4 rtl:rotate-180" />
                  {t("back")}
                </Button>
                <Button className="flex-1" onClick={handleStep2Continue} disabled={isSubmitting || !isBotLinked}>
                  {t("continue")}
                  <ChevronRight className="ml-2 h-4 w-4 rtl:rotate-180" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Choose Plan */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-semibold">{t("choosePlanTitle")}</h3>
                <p className="text-sm text-muted-foreground">{t("choosePlanDescription")}</p>
              </div>

              {/* Billing Cycle Toggle */}
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant={billingCycle === "month" ? "default" : "outline"}
                  onClick={() => {
                    trackSelectContent({ content_type: "billing_cycle", item_id: "month", location: "onboarding_step_3" });
                    setBillingCycle("month");
                  }}
                  size="sm">
                  {tPricing("monthly")}
                </Button>
                <Button
                  variant={billingCycle === "year" ? "default" : "outline"}
                  onClick={() => {
                    trackSelectContent({ content_type: "billing_cycle", item_id: "year", location: "onboarding_step_3" });
                    setBillingCycle("year");
                  }}
                  size="sm">
                  {tPricing("yearly")}
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {PricingPlans.map((plan) => {
                  const isYearly = billingCycle === "year";

                  return (
                    <Card
                      key={plan.id}
                      className={cn(
                        "border-2 transition-all hover:shadow-md",
                        plan.isPopular ? "border-primary bg-primary/5" : "border-border",
                      )}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{tPricing(`plan.${plan.id}`)}</CardTitle>
                        <CardDescription className="space-y-1">
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-foreground">{tPricing("freeTrialLabel")}</span>
                            <span className="text-sm font-medium text-muted-foreground">{tPricing("trialPeriod")}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <span>{tPricing("then")}</span>
                            {SALE_PERCENTAGE !== 0 && (
                              <span className="text-xs font-normal text-red-500 line-through">
                                {formatPrice(plan.prices[billingCycle].productId, {})}
                              </span>
                            )}
                            <span className="font-medium text-foreground">{formatPrice(plan.prices[billingCycle].productId, { sale: true })}</span>
                            <span>{tPricing("perMonth")}</span>
                          </div>
                        </CardDescription>
                        {isYearly && (
                          <p className="text-xs text-muted-foreground">
                            {tPricing("billedAnnually", { price: formatPrice(plan.prices[billingCycle].productId, { sale: true, annual: true }) })}
                          </p>
                        )}
                      </CardHeader>
                      <CardContent className="pb-4 pt-0">
                        <ul className="space-y-1.5">
                          {plan.features.slice(0, 3).map((feature) => (
                            <li key={feature.id} className="flex items-center gap-2 text-xs">
                              <Check className="h-3 w-3 shrink-0 text-primary" />
                              <span className="truncate">
                                {feature.id === "history"
                                  ? tPricing(`features.${feature.id}.${plan.id === "basic" ? "nameBasic" : "namePro"}`)
                                  : tPricing(`features.${feature.id}.name`)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <Button
                          className="mt-4 w-full"
                          variant={plan.isPopular ? "default" : "outline"}
                          onClick={() => handleCompleteSetup(plan.id)}
                          disabled={isSubmitting}>
                          {tPricing("startFreeTrialBtn")}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <p className="text-center text-xs text-muted-foreground">{tPricing("cancelAnytime")}</p>

              <div className="pt-2">
                <Button variant="outline" className="w-full" onClick={handleStep3Back} disabled={isSubmitting}>
                  <ChevronLeft className="mr-2 h-4 w-4 rtl:rotate-180" />
                  {t("back")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
