import type { Metadata } from "next";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://expenselizer.com";

export function constructMetadata({
  title = "Expenselizer - Expense Tracker with Telegram Integration",
  description = "Track, manage, and analyze your expenses efficiently with Expenselizer. Connect your Telegram account to log expenses on the go.",
  image = "/og-image.png",
  icons = "/favicon.ico",
  noIndex = false,
  locale = "en",
  path = "/",
}: {
  title?: string;
  description?: string;
  image?: string;
  icons?: string;
  noIndex?: boolean;
  locale?: string;
  path?: string;
} = {}): Metadata {
  const metadataBase = new URL(baseUrl);
  const canonicalPath = locale === "en" ? path : `/${locale}${path}`;
  const canonicalUrl = `${baseUrl}${canonicalPath}`;

  return {
    title,
    description,
    metadataBase,
    icons,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${baseUrl}${path}`,
        ar: `${baseUrl}/ar${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Expenselizer",
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      creator: "@devlizer",
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
    keywords: [
      "expense tracker",
      "budget management",
      "personal finance",
      "telegram bot",
      "expense management",
      "spending tracker",
      "financial reports",
      "money management",
      "budget tracker",
      "cost tracker",
      "daily expense tracker",
      "monthly budget planner",
      "personal budget app",
      "finance tracker",
      "expense logging",
      "receipt tracker",
      "subscription tracker",
      "income and expense tracker",
      "household budget",
      "travel expense tracker",
      "small business expenses",
      "financial planning",
      "savings tracker",
      "debt tracker",
      "expense categorization",
      "telegram expense bot",
      "chatbot finance",
      "whatsapp expense tracker",
      "automated expense tracking",
      "real time expense sync",
      "expense dashboard",
      "spending analytics",
      "visual spending reports",
      "pie chart expenses",
      "expense breakdown",
      "financial insights",
      "cost analysis",
      "spending habits",
      "budget vs actual",
      "recurring expenses",
      "bill reminder",
      "payment tracker",
      "cryptocurrency expenses",
      "multi currency tracker",
      "usd expense tracker",
      "eur expense tracker",
      "gbp expense tracker",
      "sar expense tracker",
      "aed expense tracker",
      "free expense tracker",
      "cheap budget app",
      "affordable finance tool",
      "expense tracker saas",
      "web expense tracker",
      "online budget tool",
      "cross platform expense app",
      "mobile friendly expense tracker",
      "responsive budget app",
      "dark mode finance app",
      "secure expense storage",
      "encrypted financial data",
      "privacy first budget app",
      "open source expense tracker alternative",
      "mint alternative",
      "ynab alternative",
      "pocketguard alternative",
      "splitwise alternative",
      "tricount alternative",
      "goodbudget alternative",
      "everydollar alternative",
      "wally alternative",
      "zeta alternative",
    ],
    authors: [{ name: "Expenselizer", url: baseUrl }],
    creator: "Expenselizer",
    publisher: "Expenselizer",
    category: "Finance",
    applicationName: "Expenselizer",
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      title: "Expenselizer",
      statusBarStyle: "black-translucent",
    },
    formatDetection: {
      telephone: false,
      date: false,
      address: false,
      email: false,
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  };
}
