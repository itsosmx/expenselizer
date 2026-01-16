import { dodoPaymentsClient } from "@/lib/dodopayments";
import { SubscriptionStatus } from "@/types/billing.type";
import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle, XCircle, AlertCircle, Loader2, ArrowRight } from "lucide-react";

export default async function ReturnPage({ searchParams }: { searchParams: Promise<{ subscription_id: string; status: SubscriptionStatus }> }) {
  const { subscription_id, status } = await searchParams;

  let subscription = null;
  try {
    subscription = await dodoPaymentsClient.subscriptions.retrieve(subscription_id);
  } catch (error) {
    console.error("Failed to retrieve subscription:", error);
  }

  const isSuccess = status === SubscriptionStatus.Active;
  const isPending = status === SubscriptionStatus.Pending;
  const isFailed = status === SubscriptionStatus.Failed || status === SubscriptionStatus.Expired || status === SubscriptionStatus.Cancelled;

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: subscription?.currency || "USD",
  });

  return (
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
            {isSuccess && "Payment Successful!"}
            {isPending && "Payment Processing"}
            {isFailed && "Payment Failed"}
            {!isSuccess && !isPending && !isFailed && "Payment Status Updated"}
          </CardTitle>
          <CardDescription>
            {isSuccess && "Your subscription has been successfully activated. Thank you for your purchase!"}
            {isPending && "We are currently processing your payment. You will be notified once it's completed."}
            {isFailed && "There was an issue processing your payment. Please try again or contact support."}
            {!isSuccess && !isPending && !isFailed && `Your subscription status is ${status}.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {subscription && (
            <div className="rounded-lg border p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{currencyFormatter.format(subscription.recurring_pre_tax_amount / 100)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Status</span>
                <span className="capitalize font-medium">{status.replace("_", " ")}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Billing Period</span>
                <span className="capitalize font-medium">{subscription.subscription_period_interval}ly</span>
              </div>
              {subscription.next_billing_date && (
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Next Billing Date</span>
                  <span className="font-medium">{new Date(subscription.next_billing_date).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <div className="flex flex-col gap-2 p-4">
          <Button asChild className="w-full">
            <Link href="/dashboard">
              Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/dashboard/billing">View Billing Details</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
