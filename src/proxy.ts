import { NextRequest, NextResponse } from "next/server";
import createMiddleware from 'next-intl/middleware';
import { routing } from "@/i18n/routing";


// Reusable CSP Directives
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "connect-src 'self' https://expenselizer.com https://www.google.com https://www.google-analytics.com",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com",
  "frame-src 'self' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  // "img-src 'self' data: https://images.example.com",
  "font-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "upgrade-insecure-requests"
].join("; ");

function applySecurityHeaders(headers: Headers) {
  // headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  headers.set("X-DNS-Prefetch-Control", "on");
  headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer, strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("X-XSS-Protection", "1; mode=block");
}


const handleI18nRouting = createMiddleware(routing);

const protectedRoutes: (string | RegExp)[] = [
  /^\/[^/]*\/dashboard(\/.*)?$/,  // Matches /:locale/dashboard and /:locale/dashboard/*
  /\/dashboard(\/.*)?$/, // Matches /dashboard and /dashboard/*
  /^\/[^/]*\/onboarding$/,  // Matches /:locale/onboarding
  /\/onboarding$/  // Matches /onboarding
] as const;

export async function proxy(request: NextRequest) {

  const customHeaders = new Headers(request.headers);
  const i18nResponse = handleI18nRouting(new NextRequest(request.url, { headers: customHeaders }));
  const responseHeaders = new Headers(i18nResponse.headers);
  applySecurityHeaders(responseHeaders);
  return new NextResponse(i18nResponse.body, {
    headers: responseHeaders,
    status: i18nResponse.status,
    statusText: i18nResponse.statusText
  })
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