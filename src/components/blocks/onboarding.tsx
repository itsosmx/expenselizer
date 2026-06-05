"use client";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import React from "react";
import { Send, Copy, Check, Sparkles, Globe, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { useUserConnections, useUpdateUserProfile } from "@/queries/user.query";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardDescription } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLocalizedCurrencies } from "@/lib/currencies";
import { useRouter, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default function Onboarding({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = useSession();
  const [copied, setCopied] = React.useState(false);
  const { data: connections, isPending: connectionsPending } = useUserConnections();
  const { mutateAsync: updateUserProfile } = useUpdateUserProfile();
  const t = useTranslations("dashboard.onboarding");
  const tRoot = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale();

  const localizedCurrencies = getLocalizedCurrencies(currentLocale);

  const copyToken = async () => {
    if (session?.user.token) {
      await navigator.clipboard.writeText(session.user.token);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCurrencyChange = async (currency: string) => {
    try {
      await updateUserProfile({ currency });
      await refetch();
      toast.success(t("preferencesUpdated"));
    } catch {
      toast.error(t("preferencesUpdateFailed"));
    }
  };

  const handleLocaleChange = async (locale: string) => {
    if (locale === currentLocale) return;
    try {
      await updateUserProfile({ locale });
      await refetch();
      router.replace(pathname, { locale });
      toast.success(t("preferencesUpdated"));
    } catch {
      toast.error(t("preferencesUpdateFailed"));
    }
  };

  if (isPending || connectionsPending) return children;
  if (connections && connections.length) return children;

  return (
    <div className="mx-auto p-4 sm:p-6 lg:p-8  bg-background z-50">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("welcomeTitle")}</h1>
          </div>
          <p className="text-muted-foreground text-lg">{t("welcomeSubtitle")}</p>
        </div>

        {/* Preferences Step */}
        <div className="relative border rounded-lg p-6 space-y-4 bg-card hover:shadow-md transition-shadow">
          <div className="flex items-start gap-4">
            <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{t("preferencesTitle")}</h3>
                <p className="text-sm text-muted-foreground">{t("preferencesDescription")}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Language */}
                <div className="space-y-2">
                  <label htmlFor="onboarding-locale" className="text-sm font-medium flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    {t("languageLabel")}
                  </label>
                  <Select value={currentLocale} onValueChange={handleLocaleChange}>
                    <SelectTrigger id="onboarding-locale" className="w-full">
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
                </div>

                {/* Currency */}
                <div className="space-y-2">
                  <label htmlFor="onboarding-currency" className="text-sm font-medium flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    {t("currencyLabel")}
                  </label>
                  <Select value={session?.user?.currency || "USD"} onValueChange={handleCurrencyChange}>
                    <SelectTrigger id="onboarding-currency" className="w-full">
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
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4 mt-8">
          {/* Step 1 */}
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">1</div>
              <div className="flex-1 space-y-3">
                <h3 className="font-semibold text-lg">{t("step2Title")}</h3>
                <p className="text-sm text-muted-foreground">{t("step2Description")}</p>
                <Alert>
                  <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                    <code className="flex-1 font-mono text-sm bg-muted px-3 py-2 rounded break-all">{session?.user.token}</code>
                    <Button size="sm" variant="outline" onClick={copyToken} className="shrink-0">
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          {t("copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          {t("copy")}
                        </>
                      )}
                    </Button>
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>

          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">2</div>
              <div className="flex-1 space-y-3">
                <h3 className="font-semibold text-lg">{t("step1Title")}</h3>
                <p className="text-sm text-muted-foreground">{t("step1Description")}</p>
                <div className="flex items-center gap-4">
                  <Button asChild>
                    <Link href="https://t.me/Expenselizerbot?start=link" target="_blank" rel="noopener noreferrer">
                      <Send />
                      {t("openTelegramBot")}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}

          {/* Step 3 */}
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                3
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="font-semibold text-lg">{t("step3Title")}</h3>
                <p className="text-sm text-muted-foreground">{t("step3Description")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <Card className="text-sm">
          <CardDescription className="text-center">
            {t.rich("footerNote", {
              strong: (chunks) => <strong>{chunks}</strong>,
            })}
          </CardDescription>
        </Card>
      </div>
    </div>
  );
}
