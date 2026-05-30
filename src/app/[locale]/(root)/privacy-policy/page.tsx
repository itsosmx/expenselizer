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
    title: t("privacy.title"),
    description: t("privacy.description"),
    locale,
    path: "/privacy-policy",
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return (
    <>
    <JsonLd data={getWebPageJsonLd(locale, t("privacy.title"), t("privacy.description"), "/privacy-policy")} />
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
          <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">1. Introduction</h2>
          <p className="leading-relaxed text-muted-foreground">
            Welcome to Expenselizer (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to protecting your privacy and ensuring the security of your personal and financial information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our expense management application, including our Telegram bot integration.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            By accessing or using Expenselizer, you signify that you have read, understood, and agree to our collection, storage, use, and disclosure of your personal information as described in this Privacy Policy and our Terms of Service.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">2. Information We Collect</h2>
          <div className="space-y-4">
            <h3 className="text-xl font-medium">2.1 Personal Information</h3>
            <p className="leading-relaxed text-muted-foreground">
              When you register for an account, we may collect personal details such as:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Full name</li>
              <li>Email address</li>
              <li>Telegram username and ID (when you connect your Telegram account)</li>
              <li>Profile picture (if imported from providers)</li>
            </ul>

            <h3 className="text-xl font-medium">2.2 Financial Data</h3>
            <p className="leading-relaxed text-muted-foreground">
              To provide our expense tracking services, we collect data you input directly or via our Telegram bot, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Expense amounts and currencies</li>
              <li>Transaction descriptions and categories</li>
              <li>Dates and times of transactions</li>
              <li>Budget limits and financial goals</li>
            </ul>

            <h3 className="text-xl font-medium">2.3 Payment Information</h3>
            <p className="leading-relaxed text-muted-foreground">
              We offer paid subscription plans. All payment processing is handled by our third-party payment processor (Dodo Payments). We do not store your full credit card details on our servers. The data stored by us is limited to payment status, transaction IDs, and subscription validity periods.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">3. How We Use Your Information</h2>
          <p className="leading-relaxed text-muted-foreground">
            We use the information we collect for the following purposes:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>To provide and maintain the Expenselizer service.</li>
            <li>To facilitate the logging of expenses via Telegram.</li>
            <li>To generate financial reports and visualizations for your dashboard.</li>
            <li>To process your subscription payments.</li>
            <li>To send you administrative information, such as updates, security alerts, and support messages.</li>
            <li>To improve our website and applicaiton functionality.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">4. Telegram Integration</h2>
          <p className="leading-relaxed text-muted-foreground">
            Our service integrates with Telegram to allow you to log expenses via chat. By connecting your Telegram account:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>We store your Telegram User ID to link your messages to your Expenselizer account.</li>
            <li>We process text messages you send specifically to the Expenselizer Bot to extract expense data.</li>
            <li>We do not access your private chats with other users or groups.</li>
            <li>We may send you notifications and reports via the Telegram bot as per your settings.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">5. Data Sharing and Disclosure</h2>
          <p className="leading-relaxed text-muted-foreground">
            We do not sell, trade, or rent your personal identification information to others. We may share generic aggregated demographic information not linked to any personal identification information regarding visitors and users with our business partners.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            We may disclose your information to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Service Providers:</strong> Third-party vendors who perform services on our behalf, such as payment processing, hosting, and email delivery.</li>
            <li><strong>Legal Requirements:</strong> If required to do so by law or in response to valid requests by public authorities.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">6. Data Security</h2>
          <p className="leading-relaxed text-muted-foreground">
            We use administrative, technical, and physical security measures to help protect your personal information. Your data is encrypted in transit using SSL/TLS technology. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">7. Your Data Rights</h2>
          <p className="leading-relaxed text-muted-foreground">
            Depending on your location, you may have the following rights regarding your data:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Access:</strong> Request copies of your personal data.</li>
            <li><strong>Correction:</strong> Request that we correct any information you believe is inaccurate.</li>
            <li><strong>Deletion:</strong> Request that we erase your personal data (&quot;Right to be forgotten&quot;).</li>
            <li><strong>Export:</strong> Request to export your data in a machine-readable format.</li>
          </ul>
          <p className="leading-relaxed text-muted-foreground mt-2">
            You can manage most of your data directly within the Expenselizer dashboard. For other requests, please contact our support.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">8. Cancellations and Refunds</h2>
          <p className="leading-relaxed text-muted-foreground">
            You may cancel your subscription at any time via your dashboard. Cancellation will be effective at the end of your current billing period. We offer a 7-day free trial to allow you to evaluate our service.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">9. Contact Us</h2>
          <p className="leading-relaxed text-muted-foreground">
            If you have questions or comments about this Privacy Policy, please contact us at:
          </p>
          <div className="mt-2 text-muted-foreground">
            <p>Email: support@notifications.expenselizer.com</p>
          </div>
        </section>
      </div>
    </div>
    </>
  );
}
