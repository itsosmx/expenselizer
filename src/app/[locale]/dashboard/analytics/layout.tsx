import { constructMetadata } from "@/lib/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("dashboard.title"),
    description: t("dashboard.description"),
    locale,
    path: "/dashboard/analytics",
    noIndex: true,
  });
}

export default function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
