import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Send, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Footer from "@/components/blocks/footer";
import { constructMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/blocks/json-ld";
import { siteJsonLd, softwareAppJsonLd } from "@/lib/json-ld";
import { PricingPlans } from "@/lib/pricing";

export const metadata = constructMetadata({
  title: "Expense Management Simplified | Expenselizer",
  description: "Track, manage, and analyze your expenses efficiently with Expenselizer. Connect your Telegram account to log expenses on the go.",
});

export default function LandingPage() {
  const formatPrice = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [siteJsonLd, softwareAppJsonLd] }} />
      <div className="flex min-h-screen flex-col font-sans selection:bg-primary/20">
        {/* Background Gradients - Atmospheric Depth */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-[100px] opacity-40 mix-blend-screen animate-pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-10%] h-[600px] w-[600px] rounded-full bg-purple-500/20 blur-[120px] opacity-40 mix-blend-screen" />
          <div className="absolute top-[40%] left-[30%] h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[90px] opacity-30 mix-blend-screen" />
        </div>

        <main className="flex-1">
          {/* HERO SECTION */}
          <section className="relative flex flex-col items-center justify-center px-6 py-24 md:py-32 lg:py-40 text-center space-y-8 min-h-[90vh]">
            {/* Ambient Hero Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-full blur-[120px] -z-10" />

            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm animate-fade-in-up">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              Future of Finance
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground max-w-4xl leading-[1.1] animate-fade-in-up delay-100">
              Your Financial Life, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                Seamlessly Orchestrated
              </span>
            </h1>

            <p className="max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed animate-fade-in-up delay-200">
              Expenselizer isn't just a tracker. It's a fluid digital environment where your expenses, reports, and insights come together in perfect
              clarity. Directly from Telegram to a beautiful dashboard.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-center animate-fade-in-up delay-300">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="rounded-full px-8 py-6 text-lg shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 bg-gradient-to-r from-primary to-secondary border-none">
                  Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="ghost" size="lg" className="rounded-full px-8 py-6 text-lg hover:bg-primary/5">
                  Explore Features
                </Button>
              </Link>
            </div>

            {/* Mockup / Visual Anchor */}
            <div className="mt-16 relative w-full max-w-5xl aspect-video rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black/5 backdrop-blur-sm animate-fade-in-up delay-500 group">
              <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent opacity-50" />
              <video src="/Expenselizer.mp4" autoPlay loop muted controls className="w-full h-full object-contain shadow-2xl">
                <track kind="captions" />
              </video>
            </div>
          </section>

          {/* FEATURES / BENEFITS - "Comprehension" */}
          <section id="features" className="py-24 px-6 relative z-10">
            <div className="container mx-auto">
              <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-linear-to-b from-foreground to-foreground/50">
                  Crafted for Momentum
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Experience a tool that moves as fast as you do, with features designed for fluidity and control.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  {
                    icon: <Send className="h-8 w-8 text-blue-500" />,
                    title: "Telegram Integration",
                    desc: "Chat with your finances. Log expenses as naturally as sending a message to a friend.",
                    gradient: "from-blue-500/10 to-cyan-500/10",
                  },
                  {
                    icon: <BarChart3 className="h-8 w-8 text-purple-500" />,
                    title: "Crystal Clear Insights",
                    desc: "Visualize spending patterns with gradients that make data beautiful and understandable.",
                    gradient: "from-purple-500/10 to-pink-500/10",
                  },
                  {
                    icon: <Zap className="h-8 w-8 text-amber-500" />,
                    title: "Instant Sync",
                    desc: "Real-time updates across all devices. Your financial reality, always up to date.",
                    gradient: "from-amber-500/10 to-orange-500/10",
                  },
                ].map((feature, i) => (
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
                      <div className="mb-6 inline-block p-3 rounded-2xl bg-background/50 border border-white/10 shadow-sm">{feature.icon}</div>
                      <h3 className="text-2xl font-semibold mb-3">{feature.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TRUST / PRICING - "Trust & Desire" */}
          <section id="pricing" className="py-24 px-6 relative overflow-hidden">
            {/* Background Mesh */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />

            <div className="container mx-auto max-w-5xl">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h2 className="text-3xl md:text-4xl font-bold">
                    Simple, Transparent, <br />
                    <span className="text-primary">Empowering.</span>
                  </h2>
                  <p className="text-lg text-muted-foreground">
                    Choose the plan that fits your financial velocity. Start for free, upgrade for power.
                  </p>

                  <div className="flex flex-col gap-4">
                    {["Unlimited Transaction Logging", "Smart Categorization", "Monthly Reports", "Secure Cloud Storage"].map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="h-6 w-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <span className="text-foreground/80">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing Card Concept */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl blur-2xl opacity-20 transform rotate-6 scale-105" />
                  <div className="relative bg-background/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="text-xl font-medium text-muted-foreground">Premium Access</h3>
                        <div className="mt-2 flex items-baseline gap-1">
                          <span className="text-4xl font-bold text-foreground">Free</span>
                          <span className="text-sm font-medium text-muted-foreground">/ 7-day trial</span>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">Recommended</div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-8">
                      Unlock the full potential of Expenselizer with advanced analytics, unlimited history, and priority support.
                    </p>

                    <Link href="/signup">
                      <Button className="w-full py-6 text-lg rounded-xl shadow-lg hover:shadow-primary/25 transition-all outline-none ring-0">
                        Start Free Trial
                      </Button>
                    </Link>
                    <p className="mt-4 text-xs text-center text-muted-foreground">Cancel anytime.</p>
                  </div>
                </div>
              </div>

              <div className="mt-16 grid gap-6 md:grid-cols-2">
                {PricingPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={cn("relative rounded-3xl border bg-background/70 p-6 shadow-sm backdrop-blur-sm grid", {
                      "border-primary/40 shadow-primary/10": plan.isPopular,
                      "border-white/10": !plan.isPopular,
                    })}>
                    {plan.isPopular ? (
                      <div className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow">
                        Most Popular
                      </div>
                    ) : null}

                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold">{plan.name}</h3>
                        <p className="text-sm text-muted-foreground">7-day free trial</p>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold">{formatPrice(plan.prices.month.amount)}</div>
                        <div className="text-xs text-muted-foreground">per month</div>
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      {plan.features.map((feature) => (
                        <div key={feature.id} className="flex items-start gap-3">
                          <div
                            className={cn("mt-0.5 flex h-6 w-6 items-center justify-center rounded-full", {
                              "bg-green-500/15 text-green-500": !!feature.value,
                              "bg-muted text-muted-foreground": !feature.value,
                            })}>
                            {feature.value ? <CheckCircle2 className="h-4 w-4" /> : <X className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{feature.name}</p>
                            <p className="text-xs text-muted-foreground">{feature.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-col gap-2">
                      <Link href="/signup">
                        <Button className="w-full" variant={plan.isPopular ? "default" : "outline"}>
                          Start free trial
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ - "Addressing Doubts" */}
          <section id="faq" className="py-24 px-6 relative z-10 w-full">
            <div className="container mx-auto max-w-3xl">
              <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-5xl font-bold">Frequently Asked Questions</h2>
                <p className="text-xl text-muted-foreground">Everything you need to know about Expenselizer.</p>
              </div>

              <Accordion type="single" collapsible className="w-full">
                {[
                  {
                    question: "Is Expenselizer free to use?",
                    answer:
                      "We offer a 7-day free trial on all plans. After the trial, you can choose between our Basic plan ($1/month) or Premium plan ($5/month). You can cancel anytime without any hidden fees.",
                  },
                  {
                    question: "How does the Telegram integration work?",
                    answer:
                      "Once you connect your Telegram account from the dashboard, you can chat with our bot to log expenses. Just send a message like '12.50 Lunch' and it will be securely logged and categorized instantly.",
                  },
                  {
                    question: "Is my financial data secure?",
                    answer:
                      "Yes, absolutely. We use industry-standard encryption to protect your data both in transit and at rest. We never sell your personal financial information to third parties.",
                  },
                  {
                    question: "Can I cancel my subscription anytime?",
                    answer:
                      "Yes! There are no long-term contracts. You can manage or cancel your subscription at any time directly from your dashboard billing settings.",
                  },
                ].map((faq, i) => (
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
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
                Ready to clarify your <br />
                financial future?
              </h2>
              <p className="text-xl text-muted-foreground">
                Join thousands of users who have transformed their expense tracking into a seamless part of their lifestyle.
              </p>
              <Link href="/signup">
                <Button
                  size="lg"
                  className="h-14 px-10 rounded-full text-lg bg-foreground text-background hover:bg-foreground/90 transition-transform hover:scale-105 duration-300">
                  Get Started Now
                </Button>
              </Link>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
