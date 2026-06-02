import { auth } from "@/lib/auth";
import { ChartPieIcon, MessageCircleIcon, Wallet2Icon } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("auth.layout");

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    return redirect("/");
  }
  

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 container mx-auto max-w-7xl">
      <div className="hidden lg:flex flex-col justify-between p-10">
        <Link href="/" className="flex items-center gap-2 font-bold text-foreground text-2xl">
          <div className="bg-primary text-primary-foreground p-1 rounded-md">
            <Wallet2Icon size={32} />
          </div>
          {t("brand")}
        </Link>
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">{t("heroTitle")}</h3>
            <p>{t("heroSubtitle")}</p>
          </div>
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm">
                <MessageCircleIcon size={24} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">{t("feature1Title")}</h4>
                <p className="text-sm">{t("feature1Description")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm">
                <ChartPieIcon size={24} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">{t("feature2Title")}</h4>
                <p className="text-sm">{t("feature2Description")}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="text-sm">{t("copyright", { year: new Date().getFullYear() })}</div>
      </div>
      <div className="flex items-center justify-center p-6 md:p-10 bg-muted">
        <div className="w-full max-w-md space-y-6">{children}</div>
      </div>
    </div>
  );
}
