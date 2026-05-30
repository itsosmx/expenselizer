import { constructMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/blocks/json-ld";
import { getWebPageJsonLd } from "@/lib/json-ld";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("terms.title"),
    description: t("terms.description"),
    locale,
    path: "/terms-and-condition",
  });
}

export default async function TermsAndConditionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return (
    <>
    <JsonLd data={getWebPageJsonLd(locale, t("terms.title"), t("terms.description"), "/terms-and-condition")} />
    <div className="container max-w-4xl mx-auto py-12 px-6">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-primary gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      <div className="space-y-8">
        <div className="space-y-2 border-b border-border/50 pb-8">
          <h1 className="text-4xl font-bold tracking-tight">Terms and Conditions</h1>
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">1. Acceptance of Terms</h2>
          <p className="leading-relaxed text-muted-foreground">
            By accessing or using the Expenselizer website and application (&quot;Service&quot;), you agree to be bound by these Terms and Conditions (&quot;Terms&quot;). If you disagree with any part of the terms, you may not access the Service.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">2. Description of Service</h2>
          <p className="leading-relaxed text-muted-foreground">
            Expenselizer provides an expense tracking and management platform that integrates with Telegram. The Service allows users to log expenses via a Telegram bot, view analytics on a web dashboard, and generate financial reports.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">3. User Accounts</h2>
          <p className="leading-relaxed text-muted-foreground">
            To use certain features of the Service, you must register for an account. You agree to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Provide accurate, current, and complete information during the registration process.</li>
            <li>Maintain the security of your password and accept all risks of unauthorized access to your account.</li>
            <li>Notify us immediately if you discover or suspect any security breaches related to the Service.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">4. Subscriptions and Billing</h2>
          <div className="space-y-4">
            <h3 className="text-xl font-medium">4.1 Pricing Plans</h3>
            <p className="leading-relaxed text-muted-foreground">
              Expenselizer offers two paid subscription tiers:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Basic Plan:</strong> $1.00 USD per month.</li>
              <li><strong>Premium Plan:</strong> $5.00 USD per month.</li>
            </ul>

            <h3 className="text-xl font-medium">4.2 Free Trial</h3>
            <p className="leading-relaxed text-muted-foreground">
              We offer a 7-day free trial for new subscribers on both plans. You will not be charged if you cancel your subscription before the trial period ends.
            </p>

            <h3 className="text-xl font-medium">4.3 Payments</h3>
            <p className="leading-relaxed text-muted-foreground">
              Payments are processed securely through our third-party payment provider (Dodo Payments). By subscribing, you authorize us to charge your payment method for the recurring subscription fees.
            </p>

            <h3 className="text-xl font-medium">4.4 Cancellation</h3>
            <p className="leading-relaxed text-muted-foreground">
              You may cancel your subscription at any time through your account dashboard. Your access to paid features will continue until the end of the current billing cycle.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">5. Telegram Integration Usage</h2>
          <p className="leading-relaxed text-muted-foreground">
            The Service relies on the Telegram messaging platform for some functionalities. By using the Expenselizer Telegram bot, you acknowledge that:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>You are responsible for the content of messages sent to the bot.</li>
            <li>We are not responsible for downtimes or issues caused by the Telegram platform itself.</li>
            <li>You must adhere to Telegram&apos;s own Terms of Service.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">6. Intellectual Property</h2>
          <p className="leading-relaxed text-muted-foreground">
            The Service and its original content (excluding Content provided by users), features, and functionality are and will remain the exclusive property of Expenselizer and its licensors. The Service is protected by copyright, trademark, and other laws.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">7. Limitation of Liability</h2>
          <p className="leading-relaxed text-muted-foreground">
            In no event shall Expenselizer, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Service; (ii) any conduct or content of any third party on the Service; (iii) any content obtained from the Service; and (iv) unauthorized access, use or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence) or any other legal theory, whether or not we have been informed of the possibility of such damage.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">8. Modifications</h2>
          <p className="leading-relaxed text-muted-foreground">
            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will try to provide at least 30 days&apos; notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">9. Contact Us</h2>
          <p className="leading-relaxed text-muted-foreground">
            If you have any questions about these Terms, please contact us at support@notifications.expenselizer.com.
          </p>
        </section>
      </div>
    </div>
    </>
  );
}
