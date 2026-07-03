"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import UserButton from "./user-button";
import LocaleSwitcher from "./locale-switcher";
import { useTranslations } from "next-intl";
import { trackSelectContent, trackCTAClick } from "@/lib/analytics";

const navLinks = [
  { href: "#features", key: "features" as const },
  { href: "#pricing", key: "pricing" as const },
  { href: "#faq", key: "faq" as const },
];

export default function Header() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const t = useTranslations("header");

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container max-w-7xl flex h-16 mx-auto items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-semibold" onClick={() => trackSelectContent({ content_type: "logo", item_id: "header_logo", location: "header" })}>
          <Wallet className="h-6 w-6 text-primary" />
          <span className="md:text-xl text-md font-bold">
            {t("brand")}
          </span>
        </Link>

        {/* Desktop Navigation */}

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => trackSelectContent({ content_type: "nav_link", item_id: link.key, location: "header" })}
              className={cn("px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent hover:text-accent-foreground", {
                "bg-accent text-accent-foreground": isActive(link.href),
              })}>
              {t(`nav.${link.key}`)}
            </Link>
          ))}
        </nav>

        {/* Right side - Auth buttons or User menu */}
        <div className="flex items-center gap-2">
          <LocaleSwitcher variant="compact" />
          {user ? (
            <UserButton side="bottom" extended />
          ) : (
            <>
              {/* Unauthenticated state */}
              <Button variant="ghost" asChild className="hidden sm:inline-flex">
                <Link href="/signin" onClick={() => trackCTAClick("sign_in", "Sign In", "header")}>{t("signIn")}</Link>
              </Button>
              <Button asChild>
                <Link href="/signup" onClick={() => trackCTAClick("get_started", "Get Started", "header")}>{t("getStarted")}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
