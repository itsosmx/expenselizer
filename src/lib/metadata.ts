import { Metadata } from "next";

export function constructMetadata({
  title = "Expenselizer - Expense Tracker with Telegram Integration",
  description = "Track, manage, and analyze your expenses efficiently with Expenselizer. Connect your Telegram account to log expenses on the go. Offers Basic and Premium plans starting at $1/month.",
  image = "/og-image.png",
  icons = "/favicon.ico",
  noIndex = false,
}: {
  title?: string;
  description?: string;
  image?: string;
  icons?: string;
  noIndex?: boolean;
} = {}): Metadata {
  const metadataBase = new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://expenselizer.com"
  );

  return {
    title,
    description,
    // openGraph: {
    //   title,
    //   description,
    //   images: [
    //     {
    //       url: image,
    //     },
    //   ],
    //   type: "website",
    //   locale: "en_US",
    //   siteName: "Expenselizer",
    // },
    // twitter: {
    //   card: "summary_large_image",
    //   title,
    //   description,
    //   images: [image],
    //   creator: "@devlizer", // Assuming handle
    // },
    icons,
    metadataBase,
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}
