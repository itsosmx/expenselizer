import { NextRequest } from "next/server";
import createMiddleware from 'next-intl/middleware';
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const protectedRoutes: (string | RegExp)[] = [
  /^\/[^/]*\/dashboard(\/.*)?$/,  // Matches /:locale/dashboard and /:locale/dashboard/*
  /\/dashboard(\/.*)?$/, // Matches /dashboard and /dashboard/*
  /^\/[^/]*\/onboarding$/,  // Matches /:locale/onboarding
  /\/onboarding$/  // Matches /onboarding
] as const;

export async function proxy(request: NextRequest) {
  return handleI18nRouting(request);
}

export const config = {
  matcher: [
    // Skip Next.js internals, static files, AND api routes
    '/((?!_next|monitoring|manifest|sitemap\\.xml|robots\\.txt|api|trpc|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|webm|png|mp4|gif|svg|mp3|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
  ],
}

const routerMatcher = (pathname: string): boolean => {
  return protectedRoutes.some(route => {
    if (typeof route === 'string') {
      return pathname.startsWith(route);
    } else if (route instanceof RegExp) {
      return route.test(pathname);
    }
    return false;
  });
};