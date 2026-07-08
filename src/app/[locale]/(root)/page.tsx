import Link from "next/link";
import { ArrowRight, BarChart3, Lock, Send, ShieldCheck, Star, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { constructMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/blocks/json-ld";
import { getSiteJsonLd, getSoftwareAppJsonLd, getFaqPageJsonLd } from "@/lib/json-ld";
import PricingCardsPublic from "@/components/blocks/pricing-cards-public";
import { getTranslations } from "next-intl/server";
import { CTATracker } from "@/components/blocks/cta-tracker";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return constructMetadata({
    title: t("home.title"),
    description: t("home.description"),
    locale,
    path: "/",
  });
}

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  const faqData = t.raw("home.faq") as Array<{ question: string; answer: string }>;

  const faqJsonLd = getFaqPageJsonLd(locale, t, faqData);
  const siteJsonLd = getSiteJsonLd(locale, t);
  const softwareAppJsonLd = getSoftwareAppJsonLd(locale, t);

  const features = [
    { icon: Send, color: "text-blue-500", gradient: "from-blue-500/10 to-cyan-500/10" },
    { icon: BarChart3, color: "text-purple-500", gradient: "from-purple-500/10 to-pink-500/10" },
    { icon: Zap, color: "text-amber-500", gradient: "from-amber-500/10 to-orange-500/10" },
  ];
  const featureTranslations = t.raw("home.features") as Array<{ title: string; description: string }>;
  const testimonials = t.raw("home.testimonials") as Array<{ name: string; role: string; quote: string }>;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [siteJsonLd, softwareAppJsonLd, faqJsonLd] }} />
      <div className="flex min-h-screen flex-col selection:bg-primary/20">
        {/* Background Gradients - Atmospheric Depth */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-[100px] opacity-40 mix-blend-screen animate-pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-10%] h-[600px] w-[600px] rounded-full bg-purple-500/20 blur-[120px] opacity-40 mix-blend-screen" />
          <div className="absolute top-[40%] left-[30%] h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[90px] opacity-30 mix-blend-screen" />
        </div>

        <main className="flex-1 overflow-x-hidden">
          {/* HERO SECTION */}
          <section className="relative flex flex-col items-center justify-center px-6 py-24 md:py-32 lg:py-40 max-w-7xl mx-auto">
            {/* Ambient Hero Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-full blur-[120px] -z-10" />

            <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-16 lg:gap-24 w-full relative">
              <div className="flex-1 flex flex-col items-center md:items-start space-y-8">
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm animate-fade-in-up">
                  <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
                  {t("home.badge")}
                </div>

                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground max-w-5xl leading-tight animate-fade-in-up delay-100">
                  {t.rich("home.heroTitle", {
                    highlight: (chunks) => (
                      <span className="text-transparent bg-clip-text bg-linear-to-r from-primary via-primary/50 to-primary">{chunks}</span>
                    ),
                  })}
                </h1>

                <p className="max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed animate-fade-in-up delay-200">
                  {t("home.heroDescription")}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 items-center animate-fade-in-up delay-300">
                  <CTATracker action="start_journey" label="Start Journey" location="landing_hero">
                    <Link href="/signup">
                      <Button
                        size="lg"
                        className="rounded-full px-8 py-6 text-lg shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 border-none">
                        {t("home.startJourney")} <ArrowRight className="ml-2 h-5 w-5 rlt:rotate-180" />
                      </Button>
                    </Link>
                  </CTATracker>
                  <CTATracker action="explore_features" label="Explore Features" location="landing_hero">
                    <Link href="#features">
                      <Button variant="ghost" size="lg" className="rounded-full px-8 py-6 text-lg hover:bg-primary/5">
                        {t("home.exploreFeatures")}
                      </Button>
                    </Link>
                  </CTATracker>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground animate-fade-in-up">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>{t("home.trustEncrypted")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    <span>{t("home.trustPrivacy")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span>{t("home.trustUsers")}</span>
                  </div>
                </div>
              </div>

              <div className="-rotate-12 delay-500 relative">
                {/* <Image
                  src="/telegram-demo.webp"
                  alt="Expenselizer Telegram Demo"
                  width={300}
                  height={100}
                  className="w-auto h-auto max-w-[50%] md:max-w-xs animate-float"
                  priority
                /> */}
                <video
                  autoPlay={true}
                  preload="metadata"
                  loop={true}
                  width={720}
                  height={1480}
                  
                  className="h-[70vh] w-full rounded-2xl object-contain animate-float">
                  <track kind="caption" />
                  <source src={`/ar-demo.webm`} type="video/webm" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>

            {/* Mockup / Visual Anchor */}
            <div className="mt-16 relative w-full aspect-video rounded-2xl overflow-hidden backdrop-blur-sm animate-fade-in-up delay-500 group">
              <video src="/media/dashboard-demo.mp4" autoPlay loop muted className="w-full h-full object-contain">
                <track kind="captions" />
              </video>
            </div>
          </section>

          {/* FEATURES / BENEFITS - "Comprehension" */}
          <section id="features" className="py-24 px-6 relative z-10">
            <div className="container mx-auto max-w-5xl">
              <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-5xl leading-relaxed font-bold bg-clip-text text-transparent bg-linear-to-b from-foreground to-foreground/50">
                  {t("home.featuresTitle")}
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t("home.featuresSubtitle")}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {features.map((feature, i) => {
                  const feat = featureTranslations[i];
                  return (
                    <div
                      key={i}
                      className="group relative p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors duration-500 overflow-hidden">
                      <div
                        className={cn(
                          "absolute inset-0 bg-linear-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                          feature.gradient,
                        )}
                      />
                      <div className="relative z-10">
                        <div className="mb-6 inline-block p-3 rounded-2xl bg-background/50 border border-white/10 shadow-sm">
                          <feature.icon className={cn("h-8 w-8", feature.color)} />
                        </div>
                        <h3 className="text-2xl font-semibold mb-3">{feat.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{feat.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* TESTIMONIALS - "Social Proof" */}
          <section className="py-24 px-6 relative z-10">
            <div className="container mx-auto max-w-5xl">
              <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-5xl font-bold">{t("home.testimonialsTitle")}</h2>
                <p className="text-xl text-muted-foreground">{t("home.testimonialsSubtitle")}</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {testimonials.map((item, i) => (
                  <div
                    key={i}
                    className="relative p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors duration-500">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-lg mb-6 leading-relaxed text-foreground/90">&ldquo;{item.quote}&rdquo;</p>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TRUST / PRICING - "Trust & Desire" */}
          <PricingCardsPublic />

          {/* FAQ - "Addressing Doubts" */}
          <section id="faq" className="py-24 px-6 relative z-10 w-full">
            <div className="container mx-auto max-w-3xl">
              <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-5xl font-bold">{t("home.faqTitle")}</h2>
                <p className="text-xl text-muted-foreground">{t("home.faqSubtitle")}</p>
              </div>

              <Accordion type="single" collapsible className="w-full">
                {faqData.map((faq, i) => (
                  <AccordionItem key={i} value={`item-${i}`}>
                    <AccordionTrigger className="text-left text-lg">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-base">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* CTA - "Action" */}
          <section className="py-32 px-6 relative text-center">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background to-transparent z-0" />
            <div className="absolute bottom-0 left-0 right-0 h-[500px] bg-gradient-to-t from-primary/10 to-transparent blur-3xl -z-10" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-8">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                {t.rich("home.ctaTitle", {
                  br: () => <br />,
                })}
              </h2>
              <p className="text-xl text-muted-foreground">{t("home.ctaDescription")}</p>
              <CTATracker action="get_started_now" label="Get Started Now" location="landing_cta">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="h-14 px-10 rounded-full text-lg bg-foreground text-background hover:bg-foreground/90 transition-transform hover:scale-105 duration-300">
                    {t("home.getStartedNow")}
                  </Button>
                </Link>
              </CTATracker>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
