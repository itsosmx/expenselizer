import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/services/blog.service";

const baseUrl = process.env.BASE_URL || "https://expenselizer.com";

const pages = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/contact", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/privacy-policy", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/terms-and-condition", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/signin", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/signup", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/blog", changeFrequency: "weekly" as const, priority: 0.8 },
];

const locales = ["en", "ar"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await getPosts();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const page of pages) {
      const urlPath = locale === "en" ? page.path : `/${locale}${page.path}`;
      const url = `${baseUrl}${urlPath}`;

      const languages: Record<string, string> = {};
      for (const altLocale of locales) {
        const altPath = altLocale === "en" ? page.path : `/${altLocale}${page.path}`;
        languages[altLocale] = `${baseUrl}${altPath}`;
      }

      entries.push({
        url,
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages,
        },
      });
    }

    for (const post of posts) {
      const urlPath = locale === "en" ? `/blog/${post.slug}` : `/${locale}/blog/${post.slug}`;
      const url = `${baseUrl}${urlPath}`;

      const languages: Record<string, string> = {};
      for (const altLocale of locales) {
        const altPath = altLocale === "en" ? `/blog/${post.slug}` : `/${altLocale}/blog/${post.slug}`;
        languages[altLocale] = `${baseUrl}${altPath}`;
      }

      entries.push({
        url,
        lastModified: new Date(post.publishedAt),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
