import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { constructMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/blocks/json-ld";
import { getBreadcrumbJsonLd, getBlogPostingJsonLd } from "@/lib/json-ld";
import { getPostBySlug } from "@/lib/services/blog.service";
import { getTranslations } from "next-intl/server";
import MarkdownContent from "@/components/blocks/markdown-content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return constructMetadata({
      title: "Not Found | Expenselizer",
      description: "This post could not be found.",
      locale,
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  const isAr = locale === "ar";
  const localization = post.localizations?.[0];
  const title = isAr && localization?.title ? localization.title : post.title;
  const excerpt = isAr && localization?.excerpt ? localization.excerpt : post.excerpt;

  return constructMetadata({
    title: `${title} | Expenselizer`,
    description: excerpt ?? undefined,
    image: post.thumbnail?.url ?? undefined,
    locale,
    path: `/blog/${slug}`,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug);
  const t = await getTranslations({ locale, namespace: "metadata" });

  if (!post) {
    notFound();
  }

  const isAr = locale === "ar";
  const localization = post.localizations?.[0];
  const title = isAr && localization?.title ? localization.title : post.title;
  const excerpt = isAr && localization?.excerpt ? localization.excerpt : post.excerpt;
  const content = isAr && localization?.content ? localization.content : (post.content ?? "");

  const breadcrumbJsonLd = getBreadcrumbJsonLd(locale, [
    { name: t("siteName"), item: "/" },
    { name: locale === "ar" ? "المدونة" : "Blog", item: "/blog" },
    { name: title, item: `/blog/${slug}` },
  ]);

  const blogPostingJsonLd = getBlogPostingJsonLd(locale, {
    title,
    excerpt,
    slug: post.slug,
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    thumbnailUrl: post.thumbnail?.url ?? null,
  });

  const dateLocale = locale === "ar" ? ar : enUS;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [blogPostingJsonLd, breadcrumbJsonLd] }} />
      <div className="container mx-auto py-12 px-6 max-w-4xl">
        <div className="mb-8">
          <Link href={`/${locale}/blog`}>
            <span className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors gap-2">
              <ArrowLeft className="h-4 w-4" />
              {locale === "ar" ? "العودة إلى المدونة" : "Back to Blog"}
            </span>
          </Link>
        </div>

        <article className="prose max-w-none">
          <header className="mb-8">
            {post.thumbnail && (
              <div className="relative aspect-video rounded-2xl overflow-hidden">
                <Image src={post.thumbnail.url} alt={title} fill className="object-cover" priority sizes="(max-width: 1024px) 100vw, 1024px" />
              </div>
            )}
            <div className="space-y-4 mt-6">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">{title}</h1>
              {excerpt && <p className="text-xl text-muted-foreground leading-relaxed">{excerpt}</p>}
              <time className="text-sm text-muted-foreground" dateTime={post.publishedAt}>
                {format(new Date(post.publishedAt), "MMMM d, yyyy", { locale: dateLocale })}
              </time>
            </div>
          </header>

          <div className="border-t border-border/50">
            <MarkdownContent content={content} />
          </div>
        </article>
      </div>
    </>
  );
}
