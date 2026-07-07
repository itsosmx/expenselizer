import { dodoPaymentsClient } from "@/lib/dodopayments";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { SubscriptionStatus } from "@/types/billing.type";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle, XCircle, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { headers } from "next/headers";
import { TrackPurchase } from "@/components/blocks/track-purchase";
import { CTATracker } from "@/components/blocks/cta-tracker";

export default async function ReturnPage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ subscription_id: string; status: SubscriptionStatus }>;
  params: Promise<{ locale: string }>;
}) {
  const { subscription_id, status } = await searchParams;
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.billing" });
  const dateLocale = locale === "ar" ? ar : undefined;
  // const conversionFired = useRef(false);

  let subscription = null;
  try {
    subscription = await dodoPaymentsClient.subscriptions.retrieve(subscription_id);
  } catch (error) {
    console.error("Failed to retrieve subscription:", error);
  }

  const isSuccess = status === SubscriptionStatus.Active;

  if (isSuccess) {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user?.id) {
      try {
        await prisma.user.update({
          where: { id: session.user.id },
          data: { onboardingCompleted: true },
        });
      } catch (err) {
        console.error("Failed to update onboarding status on return:", err);
      }
    }
  }
  const isPending = status === SubscriptionStatus.Pending;
  const isFailed = status === SubscriptionStatus.Failed || status === SubscriptionStatus.Expired || status === SubscriptionStatus.Cancelled;

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: subscription?.currency || "USD",
  });

  // useEffect(() => {
  //   if (status === SubscriptionStatus.Active && !conversionFired.current) {
  //     try {
  //       const fbq = (window as any).fbq || function () {};
  //       fbq("track", "Subscribe", {
  //         subscription_id,
  //         currency: subscription?.currency,
  //         amount: subscription ? subscription.recurring_pre_tax_amount / 100 : null,
  //       });
  //       conversionFired.current = true;
  //     } catch (error) {
  //       console.error("Failed to fire Facebook Pixel event:", error);
  //     }
  //   }
  // }, [status]);

  return (
    <>
      {isSuccess && subscription && (
        <TrackPurchase
          transaction_id={subscription_id}
          value={subscription.recurring_pre_tax_amount / 100}
          currency={subscription.currency || "USD"}
          plan={subscription?.product_id || "unknown"}
          interval={subscription.subscription_period_interval || "month"}
          status={status}
        />
      )}
      <div className="flex h-full min-h-[80vh] w-full items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              {isSuccess && <CheckCircle className="h-10 w-10 text-green-500" />}
              {isPending && <Loader2 className="h-10 w-10 animate-spin text-blue-500" />}
              {isFailed && <XCircle className="h-10 w-10 text-destructive" />}
              {!isSuccess && !isPending && !isFailed && <AlertCircle className="h-10 w-10 text-yellow-500" />}
            </div>
            <CardTitle className="text-2xl font-bold">
              {isSuccess && t("returnTitleSuccess")}
              {isPending && t("returnTitlePending")}
              {isFailed && t("returnTitleFailed")}
              {!isSuccess && !isPending && !isFailed && t("returnTitleUpdated")}
            </CardTitle>
            <CardDescription>
              {isSuccess && t("returnDescSuccess")}
              {isPending && t("returnDescPending")}
              {isFailed && t("returnDescFailed")}
              {!isSuccess && !isPending && !isFailed && t("returnDescUpdated", { status })}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {subscription && (
              <div className="rounded-lg border p-4 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{t("returnAmount")}</span>
                  <span className="font-medium">{currencyFormatter.format(subscription.recurring_pre_tax_amount / 100)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{t("returnStatus")}</span>
                  <span className="capitalize font-medium">{status.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{t("returnBillingPeriod")}</span>
                  <span className="capitalize font-medium">{subscription.subscription_period_interval}ly</span>
                </div>
                {subscription.next_billing_date && (
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">{t("returnNextBillingDate")}</span>
                    <span className="font-medium">{format(new Date(subscription.next_billing_date), "PPP", { locale: dateLocale })}</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
          <div className="flex flex-col gap-2 p-4">
              <CTATracker action="go_to_dashboard" label="Go to Dashboard" location="billing_return">
            <Button asChild className="w-full">
                <Link href="/dashboard">
                  {t("goToDashboard")} <ArrowRight className="ml-2 h-4 w-4 rtl:rotate-180" />
                </Link>
            </Button>
              </CTATracker>
              <CTATracker action="view_billing_details" label="View Billing Details" location="billing_return">
            <Button asChild variant="outline" className="w-full">
                <Link href="/dashboard/billing">{t("viewBillingDetails")}</Link>
            </Button>
              </CTATracker>
          </div>
        </div>
      </div>
    </>
  );
}
