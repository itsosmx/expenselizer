"use client";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import React from "react";
import { Send, Copy, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { useUserConnections } from "@/queries/user.query";
import { useTranslations } from "next-intl";
import { Card, CardDescription } from "../ui/card";

export default function Onboarding({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const [copied, setCopied] = React.useState(false);
  const { data: connections, isPending: connectionsPending } = useUserConnections();
  const t = useTranslations("dashboard.onboarding");

  const copyToken = async () => {
    if (session?.user.token) {
      await navigator.clipboard.writeText(session.user.token);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 2000);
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

        {/* Steps */}
        <div className="space-y-4 mt-8">
          {/* Step 1 */}
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">1</div>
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
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">2</div>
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
