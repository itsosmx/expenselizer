import type { MetadataRoute } from "next";

const baseUrl = process.env.BASE_URL || "https://expenselizer.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/api/"]
    },
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
