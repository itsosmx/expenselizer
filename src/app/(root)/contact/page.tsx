"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Mail, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { JsonLd } from "@/components/blocks/json-ld";
import { getContactPageJsonLd } from "@/lib/json-ld";
import { useContactMutation } from "@/queries/contact.query";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { mutateAsync, isPending } = useContactMutation();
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
      toast.promise(mutateAsync(data), {
        loading: "Sending message...",
        success: () => {
          reset();
          return "Message sent successfully!";
        },
        error: "Failed to send message. Please try again later.",
      });
    } catch (error) {
      toast.error("Failed to send message. Please try again later.");
      console.error("Contact form submission error:", error);
    }
  };

  return (
    <>
      <JsonLd data={getContactPageJsonLd()} />
      <div className="container py-24 px-6 mx-auto relative z-10">
        {/* Visual Background Elements */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[20%] right-[10%] h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px] opacity-40 mix-blend-screen" />
          <div className="absolute bottom-[20%] left-[10%] h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px] opacity-40 mix-blend-screen" />
        </div>

        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Get in Touch</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Have questions about Expenselizer? We're here to help you manage your financial journey.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Contact Form */}
            <Card className="border-white/10 bg-background/60 backdrop-blur-sm h-fit">
              <CardHeader>
                <CardTitle>Send us a message</CardTitle>
                <CardDescription>We typically respond within 24 hours.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your name" {...register("name")} disabled={isPending} />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="you@example.com" {...register("email")} disabled={isPending} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" {...register("subject")} disabled={isPending} />
                    {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more about your inquiry..."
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
                        Sending...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            {/* Contact Information & Support Channels */}
            <div className="space-y-6">
              <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-2xl">Support Channels</CardTitle>
                  <CardDescription>Choose the best way to reach us.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">Email Support</h3>
                      <p className="text-muted-foreground text-sm">For general inquiries, account issues, and billing questions.</p>
                      <Link href="mailto:support@notifications.expenselizer.com" className="text-primary hover:underline font-medium inline-block mt-2">
                        support@notifications.expenselizer.com
                      </Link>
                    </div>
                  </div>

                  {/* <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-xl bg-sky-500/10 text-sky-500">
                    <Send className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg">Telegram Support</h3>
                    <p className="text-muted-foreground text-sm">Chat directly with our support bot for quick answers.</p>
                    <Link href="#" className="text-primary hover:underline font-medium inline-block mt-2">
                      @ExpenselizerSupportBot
                    </Link>
                  </div>
                </div> */}

                  {/* <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg">Community</h3>
                    <p className="text-muted-foreground text-sm">Join our channel for updates, tips, and feature announcements.</p>
                    <Link href="#" className="text-primary hover:underline font-medium inline-block mt-2">
                      t.me/expenselizer_updates
                    </Link>
                  </div>
                </div> */}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
