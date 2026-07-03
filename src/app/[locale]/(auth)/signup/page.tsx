"use client";

import { useState, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signUp, signIn } from "@/lib/auth-client";
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircleIcon } from "lucide-react";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslations } from "next-intl";
import { trackSignUp, trackCTAClick } from "@/lib/analytics";

interface ISignUpValues {
  name: string;
  email: string;
  password: string;
}

export default function SignUpPage() {
  const t = useTranslations("auth.signUp");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signUpSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, { message: t("nameMin") }),
        email: z.email({ message: t("invalidEmail") }),
        password: z.string().min(8, { message: t("passwordMin") }),
      }),
    [t]
  );

  const form = useForm<ISignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: ISignUpValues) {
    setIsLoading(true);
    setError(null);
    trackSignUp({ method: "email", location: "signup_page" });
    await signUp.email(
      {
        email: data.email,
        password: data.password,
        name: data.name,
        callbackURL: "/dashboard",
      },
      {
        onRequest: () => {
          // toast.loading("Creating account...")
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
    trackSignUp({ method: "google", location: "signup_page" });
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  }

  return (
    <div className="space-y-6">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-name">{t("nameLabel")}</FieldLabel>
                  <Input {...field} id="form-name" aria-invalid={fieldState.invalid} placeholder={t("namePlaceholder")} autoComplete="off" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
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
              {t("signUpButton")}
            </Button>
          </FieldGroup>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <Separator />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="px-2 text-muted-foreground bg-muted">{t("orContinueWith")}</span>
          </div>
        </div>

        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isGoogleLoading}>
          {isGoogleLoading && <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />}
          {isGoogleLoading ? t("googleRedirecting") : t("continueWithGoogle")}
        </Button>
      </CardContent>
      <CardFooter className="px-0 justify-center">
        <p className="text-sm text-muted-foreground">
          {t("haveAccount")}{" "}
          <Link href="/signin" className="text-primary hover:underline" onClick={() => trackCTAClick("switch_to_signin", "Sign In", "signup_page")}>
            {t("signInLink")}
          </Link>
        </p>
      </CardFooter>
    </div>
  );
}
