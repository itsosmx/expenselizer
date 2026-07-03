"use client";
import Link from "next/link";
import React from "react";
import { useTranslations } from "next-intl";
import { WalletIcon } from "lucide-react";
import LocaleSwitcher from "./locale-switcher";
import { trackSelectContent } from "@/lib/analytics";

export default function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="py-12 border-t border-white/10 relative z-10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-semibold">
          <WalletIcon className="h-6 w-6 text-primary" />
          <span>{t("brand")}</span>
        </div>

        <div className="flex gap-8 text-sm text-muted-foreground">
          <Link href="/privacy-policy" className="hover:text-foreground transition-colors" onClick={() => trackSelectContent({ content_type: "footer_link", item_id: "privacy_policy", location: "footer" })}>
            {t("privacy")}
          </Link>
          <Link href="/terms-and-condition" className="hover:text-foreground transition-colors" onClick={() => trackSelectContent({ content_type: "footer_link", item_id: "terms_and_conditions", location: "footer" })}>
            {t("terms")}
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors" onClick={() => trackSelectContent({ content_type: "footer_link", item_id: "contact", location: "footer" })}>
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
