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
        {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId="G-XPJF4E5P5S" />}

        <script
          dangerouslySetInnerHTML={{
            __html: `
    !function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1337983011587607');
fbq('track', 'PageView');
    `,
          }}></script>
        <noscript>
          <img height="1" width="1" style={{ display: "none" }} src="https://www.facebook.com/tr?id=1337983011587607&ev=PageView&noscript=1" />
        </noscript>
        <TiktokPixel />
        
      </body>
    </html>
  );
}
