const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://expenselizer.com";

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Expenselizer",
  url: baseUrl,
  description: "Expense management simplified with Telegram integration.",
  author: {
    "@type": "Organization",
    name: "Expenselizer",
    url: baseUrl,
  },
};

export const softwareAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Expenselizer",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: [
    {
      "@type": "Offer",
      price: "1.00",
      priceCurrency: "USD",
      name: "Basic Plan",
      description: "Basic expense tracking features.",
    },
    {
      "@type": "Offer",
      price: "5.00",
      priceCurrency: "USD",
      name: "Premium Plan",
      description: "Advanced expense tracking and reports.",
    },
  ],
  featureList: [
    "Telegram Integration",
    "Expense Tracking",
    "Financial Reports",
    "Budget Management",
  ],
};

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Expenselizer",
  url: baseUrl,
  logo: `${baseUrl}/logo.png`,
  sameAs: [
    "https://devlizer.com",
  ],
};

export function getBreadcrumbJsonLd(items: { name: string; item: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item.startsWith("http") ? item.item : `${baseUrl}${item.item}`,
    })),
  };
}

export function getWebPageJsonLd(title: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: description,
    url: `${baseUrl}${path}`,
    publisher: organizationJsonLd,
  };
}

export function getContactPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Expenselizer",
    description: "Get in touch with the Expenselizer team for support or inquiries.",
    url: `${baseUrl}/contact`,
    mainEntity: organizationJsonLd,
  };
}
