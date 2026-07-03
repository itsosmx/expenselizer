"use client";

import { useState, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { signIn } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslations } from "next-intl";
import { trackLogin, trackCTAClick } from "@/lib/analytics";

interface ISignInValues {
  email: string;
  password: string;
}

export default function SignInPage() {
  const t = useTranslations("auth.signIn");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signInSchema = useMemo(
    () =>
      z.object({
        email: z.email({ message: t("invalidEmail") }),
        password: z.string().min(1, { message: t("passwordRequired") }),
      }),
    [t]
  );

  const form = useForm<ISignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: ISignInValues) {
    setIsLoading(true);
    setError(null);
    trackLogin({ method: "email", location: "signin_page" });
    await signIn.email(
      {
        email: data.email,
        password: data.password,
        callbackURL: "/dashboard",
      },
      {
        onRequest: () => {
          // toast.loading("Signing in...")
        },
        onSuccess: () => {
          setIsLoading(false);
          router.push("/dashboard");
        },
        onError: (ctx) => {
          setIsLoading(false);
          setError(ctx.error.message);
        },
      }
    );
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    trackLogin({ method: "google", location: "signin_page" });
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  }

  return (
    <div className="space-y-6">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-email">{t("emailLabel")}</FieldLabel>
                  <Input {...field} id="form-email" aria-invalid={fieldState.invalid} placeholder={t("emailPlaceholder")} autoComplete="off" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-password">{t("passwordLabel")}</FieldLabel>
                  <Input {...field} id="form-password" aria-invalid={fieldState.invalid} placeholder={t("passwordPlaceholder")} autoComplete="off" type="password" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />}
              {t("signInButton")}
            </Button>
          </FieldGroup>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <Separator />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-muted px-2 text-muted-foreground">{t("orContinueWith")}</span>
          </div>
        </div>

        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isGoogleLoading}>
          {isGoogleLoading && <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />}
          {isGoogleLoading ? t("googleRedirecting") : t("continueWithGoogle")}
        </Button>
      </CardContent>
      <CardFooter className="px-0 justify-center">
        <p className="text-sm text-muted-foreground">
          {t("noAccount")}{" "}
          <Link href="/signup" className="text-primary hover:underline" onClick={() => trackCTAClick("switch_to_signup", "Sign Up", "signin_page")}>
            {t("signUpLink")}
          </Link>
        </p>
      </CardFooter>
    </div>
  );
}
