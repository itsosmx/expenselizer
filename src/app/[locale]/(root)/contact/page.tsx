"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { JsonLd } from "@/components/blocks/json-ld";
import { getContactPageJsonLd } from "@/lib/json-ld";
import { useContactMutation } from "@/queries/contact.query";
import { useParams } from "next/navigation";
import { trackContact, trackCTAClick } from "@/lib/analytics";

export default function ContactPage() {
  const t = useTranslations("contact");
  const { mutateAsync, isPending } = useContactMutation();
  const params = useParams();
  const locale = (params?.locale as string) || "en";

  const contactSchema = z.object({
    name: z.string().min(2, t("form.validation.nameMin")),
    email: z.string().email(t("form.validation.emailInvalid")),
    subject: z.string().min(5, t("form.validation.subjectMin")),
    message: z.string().min(10, t("form.validation.messageMin")),
  });

  type ContactFormValues = z.infer<typeof contactSchema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    try {
      trackContact({ method: "form", location: "contact_page" });
      toast.promise(mutateAsync(data), {
        loading: t("toast.sending"),
        success: () => {
          reset();
          return t("toast.success");
        },
        error: t("toast.error"),
      });
    } catch (error) {
      toast.error(t("toast.error"));
      // eslint-disable-next-line no-console
      console.error("Contact form submission error:", error);
    }
  };

  return (
    <>
      <JsonLd data={getContactPageJsonLd(locale)} />
      <div className="container py-24 px-6 mx-auto relative z-10">
        {/* Visual Background Elements */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[20%] right-[10%] h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px] opacity-40 mix-blend-screen" />
          <div className="absolute bottom-[20%] left-[10%] h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px] opacity-40 mix-blend-screen" />
        </div>

        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{t("title")}</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t("subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Contact Form */}
            <Card className="border-white/10 bg-background/60 backdrop-blur-sm h-fit">
              <CardHeader>
                <CardTitle>{t("form.title")}</CardTitle>
                <CardDescription>{t("form.description")}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t("form.name")}</Label>
                    <Input id="name" placeholder={t("form.namePlaceholder")} {...register("name")} disabled={isPending} />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">{t("form.email")}</Label>
                    <Input id="email" type="email" placeholder={t("form.emailPlaceholder")} {...register("email")} disabled={isPending} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">{t("form.subject")}</Label>
                    <Input id="subject" placeholder={t("form.subjectPlaceholder")} {...register("subject")} disabled={isPending} />
                    {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">{t("form.message")}</Label>
                    <Textarea
                      id="message"
                      placeholder={t("form.messagePlaceholder")}
                      className="min-h-[120px] resize-none"
                      {...register("message")}
                      disabled={isPending}
                    />
                    {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
                  </div>

                  <Button type="submit" className="w-full" disabled={isPending}>
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t("form.sending")}
                      </>
                    ) : (
                      t("form.send")
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            {/* Contact Information & Support Channels */}
            <div className="space-y-6">
              <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-2xl">{t("support.title")}</CardTitle>
                  <CardDescription>{t("support.description")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">{t("support.emailTitle")}</h3>
                      <p className="text-muted-foreground text-sm">{t("support.emailDescription")}</p>
                      <Link href="mailto:support@notifications.expenselizer.com" className="text-primary hover:underline font-medium inline-block mt-2" onClick={() => trackCTAClick("contact_email", "Support Email", "contact_page")}>
                        support@notifications.expenselizer.com
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
