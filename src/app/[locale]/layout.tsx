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
import TiktokPixel from "@/components/blocks/tiktok-pixel";
import MetaPixel from "@/components/blocks/meta-pixel";

const isProduction = process.env.NODE_ENV === "production";
const gaId = isProduction ? process.env.NEXT_PUBLIC_GA_ID : undefined;
const metaPixelId = isProduction ? process.env.NEXT_PUBLIC_META_PIXEL_ID : undefined;
const tiktokPixelId = isProduction ? process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID : undefined;

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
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
        {gaId && <GoogleAnalytics gaId={gaId} />}
        {metaPixelId && <MetaPixel pixelId={metaPixelId} />}
        {tiktokPixelId && <TiktokPixel pixelId={tiktokPixelId} />}
        
      </body>
    </html>
  );
}
