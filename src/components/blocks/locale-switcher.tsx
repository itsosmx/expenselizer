"use client";

import React from "react";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { Globe } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { authClient } from "@/lib/auth-client";
import { trackLocaleChange } from "@/lib/analytics";

interface LocaleSwitcherProps {
  variant: "select" | "submenu" | "compact";
  onChange?: (locale: string) => void;
}

export default function LocaleSwitcher({ variant, onChange }: LocaleSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const currentLocale = (params.locale as string) || routing.defaultLocale;
  const t = useTranslations();
  const isMobile = useIsMobile();
  const { data: session } = authClient.useSession();

  const handleLocaleChange = async (locale: string) => {
    if (locale === currentLocale) return;
    trackLocaleChange({ locale, location: variant });
    router.replace(pathname, { locale });

    if (session && session.user) {
      await authClient.updateUser({ locale });
    } else onChange?.(locale);
  };

  const localeOptions = routing.locales.map((locale) => ({
    value: locale,
    label: t(`locale.${locale}`),
  }));

  if (variant === "submenu") {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="cursor-pointer">
          <Globe className="mr-2 h-4 w-4" />
          {t("settings.language")}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuRadioGroup value={currentLocale} onValueChange={handleLocaleChange}>
            {localeOptions.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value} className="cursor-pointer">
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  if (variant === "compact") {
    return (
      <Select value={currentLocale} onValueChange={handleLocaleChange}>
        <SelectTrigger className="h-8 md:w-[110px] text-xs gap-1">
          <Globe className="h-3.5 w-3.5" />
          {!isMobile && <SelectValue />}
        </SelectTrigger>
        <SelectContent>
          {localeOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="space-y-2">
      <label htmlFor="locale-select" className="text-sm font-medium flex items-center gap-2">
        <Globe className="w-4 h-4" />
        {t("settings.language")}
      </label>
      <Select value={currentLocale} onValueChange={handleLocaleChange}>
        <SelectTrigger id="locale-select" className="w-full">
          <SelectValue placeholder={t("settings.language")} />
        </SelectTrigger>
        <SelectContent>
          {localeOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">{t("settings.languageDescription")}</p>
    </div>
  );
}
