import { auth } from "@/lib/auth";
import { ChartPieIcon, MessageCircleIcon, Wallet2Icon } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    return redirect("/");
  }

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 container mx-auto max-w-7xl">
      <div className="hidden lg:flex flex-col justify-between p-10">
        <div className="flex items-center gap-2 font-bold text-foreground text-2xl">
          <div className="bg-primary text-primary-foreground p-1 rounded-md">
            <Wallet2Icon size={32} />
          </div>
          Expenselizer
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">Manage your expenses with ease</h3>
            <p>Track every penny, set budgets, and achieve your financial goals.</p>
          </div>
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm">
                <MessageCircleIcon size={24} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">Telegram Integration</h4>
                <p className="text-sm">Log expenses directly from your favorite chat app.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm">
                <ChartPieIcon size={24} className="text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">Visual Reports</h4>
                <p className="text-sm">Understand your spending habits with beautiful charts.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="text-sm">&copy; {new Date().getFullYear()} Expenselizer. All rights reserved.</div>
      </div>
      <div className="flex items-center justify-center p-6 md:p-10 bg-muted">
        <div className="w-full max-w-md space-y-6">{children}</div>
      </div>
    </div>
  );
}
