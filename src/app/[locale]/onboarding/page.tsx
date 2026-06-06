import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { constructMetadata } from "@/lib/metadata";
import OnboardingWizard from "@/components/blocks/onboarding-wizard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("signup.title"),
    description: t("signup.description"),
    locale,
    path: "/onboarding",
    noIndex: true,
  });
}

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return redirect("/signin");
  }

  if (session.user.onboardingCompleted) {
    return redirect("/dashboard");
  }

  return <OnboardingWizard />;
}
