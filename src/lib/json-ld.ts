const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://expenselizer.com";

export function getSiteJsonLd(locale: string, t: (key: string) => string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: t("metadata.siteName"),
    url: locale === "en" ? baseUrl : `${baseUrl}/${locale}`,
    description: t("jsonLd.siteDescription"),
    inLanguage: locale === "ar" ? "ar" : "en",
    author: getOrganizationJsonLd(),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

type IntlT = ((key: string) => string) & { raw: (key: string) => unknown };

export function getSoftwareAppJsonLd(locale: string, t: IntlT) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: t("metadata.siteName"),
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    inLanguage: locale === "ar" ? "ar" : "en",
    offers: [
      {
        "@type": "Offer",
        price: "1.00",
        priceCurrency: "USD",
        name: locale === "ar" ? "الخطة الأساسية" : "Basic Plan",
        description: locale === "ar" ? "ميزات تتبع المصاريف الأساسية." : "Basic expense tracking features.",
      },
      {
        "@type": "Offer",
        price: "5.00",
        priceCurrency: "USD",
        name: locale === "ar" ? "الخطة المميزة" : "Premium Plan",
        description: locale === "ar" ? "تتبع المصاريف المتقدم والتقارير." : "Advanced expense tracking and reports.",
      },
    ],
    featureList: t.raw("jsonLd.featureList") as string[],
    description: t("jsonLd.softwareAppDescription"),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "120",
      bestRating: "5",
      worstRating: "1",
    },
  };
}

export function getOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Expenselizer",
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: ["https://devlizer.com"],
  };
}

export function getBreadcrumbJsonLd(
  locale: string,
  items: { name: string; item: string }[]
) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item.startsWith("http")
        ? item.item
        : `${baseUrl}${prefix}${item.item}`,
    })),
  };
}

export function getWebPageJsonLd(
  locale: string,
  title: string,
  description: string,
  path: string
) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: description,
    url: `${baseUrl}${prefix}${path}`,
    inLanguage: locale === "ar" ? "ar" : "en",
    publisher: getOrganizationJsonLd(),
  };
}

export function getContactPageJsonLd(locale: string) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: locale === "ar" ? "تواصل مع إكسبينسلايزر" : "Contact Expenselizer",
    description:
      locale === "ar"
        ? "تواصل مع فريق إكسبينسلايزر للدعم أو الاستفسارات."
        : "Get in touch with the Expenselizer team for support or inquiries.",
    url: `${baseUrl}${prefix}/contact`,
    inLanguage: locale === "ar" ? "ar" : "en",
    mainEntity: getOrganizationJsonLd(),
  };
}

export function getFaqPageJsonLd(
  locale: string,
  t: (key: string) => string,
  mainEntity: { question: string; answer: string }[]
) {
  const prefix = locale === "en" ? "" : `/${locale}`;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: t("jsonLd.faqName"),
    url: `${baseUrl}${prefix}/#faq`,
    inLanguage: locale === "ar" ? "ar" : "en",
    mainEntity: mainEntity?.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function getBlogPostingJsonLd(
  locale: string,
  post: {
    title: string;
    excerpt: string | null;
    slug: string;
    publishedAt: string;
    createdAt: string;
    thumbnailUrl: string | null;
  }
) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  const postUrl = `${baseUrl}${prefix}/blog/${post.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.thumbnailUrl ?? undefined,
    datePublished: post.publishedAt,
    dateModified: post.createdAt,
    author: {
      "@type": "Organization",
      name: "Expenselizer",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Expenselizer",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    url: postUrl,
    inLanguage: locale === "ar" ? "ar" : "en",
  };
}

export function getBlogListJsonLd(
  locale: string,
  posts: Array<{
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: string;
    thumbnailUrl: string | null;
  }>
) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  const blogUrl = `${baseUrl}${prefix}/blog`;

  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: locale === "ar" ? "مدونة إكسبنسليزر" : "Expenselizer Blog",
    url: blogUrl,
    description:
      locale === "ar"
        ? "نصائح وأدلة ورؤى حول تتبع المصاريف وإدارة الميزانية."
        : "Tips, guides, and insights on expense tracking and budgeting.",
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt ?? undefined,
      url: `${blogUrl}/${post.slug}`,
      datePublished: post.publishedAt,
      image: post.thumbnailUrl ?? undefined,
    })),
    inLanguage: locale === "ar" ? "ar" : "en",
  };
}
