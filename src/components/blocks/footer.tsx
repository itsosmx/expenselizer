"use client";
import Link from "next/link";
import React from "react";
import { useTranslations } from "next-intl";
import { WalletIcon } from "lucide-react";
import LocaleSwitcher from "./locale-switcher";

export default function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="py-12 border-t border-white/10 relative z-10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-semibold">
          <WalletIcon className="h-6 w-6 text-primary" />
          <span>Expenselizer</span>
        </div>

        <div className="flex gap-8 text-sm text-muted-foreground">
          <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
            {t("privacy")}
          </Link>
          <Link href="/terms-and-condition" className="hover:text-foreground transition-colors">
            {t("terms")}
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">
            {t("contact")}
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <LocaleSwitcher variant="compact" />
          <div className="text-xs text-muted-foreground">{t("copyright", { year: new Date().getFullYear() })}</div>
        </div>
      </div>
    </footer>
  );
}
