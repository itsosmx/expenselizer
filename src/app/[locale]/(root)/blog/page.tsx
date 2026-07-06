import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { constructMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/blocks/json-ld";
import { getBreadcrumbJsonLd, getBlogListJsonLd } from "@/lib/json-ld";
import { getPosts } from "@/lib/services/blog.service";
import { getTranslations } from "next-intl/server";
import { Card, CardContent } from "@/components/ui/card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("blog.list.title"),
    description: t("blog.list.description"),
    locale,
    path: "/blog",
  });
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const posts = await getPosts();
  const t = await getTranslations({ locale, namespace: "metadata" });

  const breadcrumbJsonLd = getBreadcrumbJsonLd(locale, [
    { name: t("siteName"), item: "/" },
    { name: locale === "ar" ? "المدونة" : "Blog", item: "/blog" },
  ]);

  const blogListJsonLd = getBlogListJsonLd(
    locale,
    posts.map((post) => ({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      publishedAt: post.publishedAt,
      thumbnailUrl: post.thumbnail?.url ?? null,
    }))
  );

  const dateLocale = locale === "ar" ? ar : enUS;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [blogListJsonLd, breadcrumbJsonLd] }} />
      <div className="container mx-auto py-24 px-6 max-w-6xl">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            {locale === "ar" ? "المدونة" : "Blog"}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {locale === "ar"
              ? "نصائح وأدلة ورؤى حول تتبع المصاريف وإدارة الميزانية."
              : "Tips, guides, and insights on expense tracking and budgeting."}
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              {locale === "ar" ? "لا توجد مقالات حالياً." : "No posts yet. Check back soon!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <Link key={post.id} href={`/${locale}/blog/${post.slug}`} className="group block">
                <Card className="overflow-hidden border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors duration-300 h-full flex flex-col">
                  {post.thumbnail && (
                    <div className="relative aspect-video overflow-hidden">
                      <Image
                        src={post.thumbnail.url}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  )}
                  <CardContent className="p-6 flex flex-col flex-1">
                    <time className="text-sm text-muted-foreground mb-2" dateTime={post.publishedAt}>
                      {format(new Date(post.publishedAt), "MMMM d, yyyy", { locale: dateLocale })}
                    </time>
                    <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="text-muted-foreground text-sm line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
