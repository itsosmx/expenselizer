"use client";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import React from "react";
import { Send, Copy, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function Onboarding() {
  const { data: session, isPending } = useSession();
  const [copied, setCopied] = React.useState(false);

  const copyToken = async () => {
    if (session?.user.token) {
      await navigator.clipboard.writeText(session.user.token);
      setCopied(true);
      toast.success("Token copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isPending) return null;
  if (session?.user.telegramChatId) return null;

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Welcome to Expenselizer!</h1>
          </div>
          <p className="text-muted-foreground text-lg">Let's connect your Telegram account to start tracking expenses effortlessly</p>
        </div>

        {/* Steps */}
        <div className="space-y-4 mt-8">
          {/* Step 1 */}
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                1
              </div>
              <div className="flex-1 space-y-3">
                <h3 className="font-semibold text-lg">Open Telegram Bot</h3>
                <p className="text-sm text-muted-foreground">Click the button below to open Telegram and start a chat with Expenselizer Bot</p>
                <div className="flex items-center gap-4">
                  <Button asChild>
                    <Link href="https://t.me/Expenselizerbot?start=link" target="_blank" rel="noopener noreferrer">
                      <Send />
                      Open Telegram Bot
                    </Link>
                  </Button>
                  <Button asChild disabled className="opacity-50 cursor-not-allowed">
                    <Link href="#" rel="noopener noreferrer">
                      <Send />
                      Discord (coming soon)
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="relative border rounded-lg p-6 space-y-3 bg-card hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                2
              </div>
              <div className="flex-1 space-y-3">
                <h3 className="font-semibold text-lg">Copy Your Link Token</h3>
                <p className="text-sm text-muted-foreground">Copy the token below and paste it in the Telegram chat to link your account</p>
                <Alert>
                  <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                    <code className="flex-1 font-mono text-sm bg-muted px-3 py-2 rounded break-all">{session?.user.token}</code>
                    <Button size="sm" variant="outline" onClick={copyToken} className="flex-shrink-0">
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy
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
                <h3 className="font-semibold text-lg">Start Tracking!</h3>
                <p className="text-sm text-muted-foreground">
                  Once linked, you can log expenses directly from Telegram and view them here in your dashboard
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <Alert className="mt-6">
          <AlertDescription className="text-sm">
            <strong>Need help?</strong> Make sure you have Telegram installed and you're logged in. The bot will guide you through the rest!
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
