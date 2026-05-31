import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit, Inter, Cairo, Alexandria } from "next/font/google";
// @ts-ignore
import "../globals.css";
import { Providers } from "@/components/providers";
import { GoogleAnalytics } from "@next/third-parties/google";
import { constructMetadata } from "@/lib/metadata";
import { getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { DirectionProvider } from "@/components/ui/direction";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const cairo = Alexandria({ subsets: ["arabic"], variable: "--font-cairo" });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("siteName"),
    description: t("defaultDescription"),
    locale,
    path: "/",
  });
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${cairo.variable} antialiased`}>
        <NextIntlClientProvider>
          <DirectionProvider dir={locale === "ar" ? "rtl" : "ltr"}>
            <Providers>{children}</Providers>
          </DirectionProvider>
        </NextIntlClientProvider>
        <GoogleAnalytics gaId="G-XPJF4E5P5S" />
      </body>
    </html>
  );
}
