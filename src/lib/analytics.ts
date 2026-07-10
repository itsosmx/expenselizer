/**
 * Google Analytics 4 event tracking utilities.
 * Uses GA4 recommended event names for consistency.
 * @see https://developers.google.com/analytics/devguides/collection/ga4/reference/events
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export type GA4EventParams = Record<string, string | number | boolean | undefined>;

export const trackEvent = (event: string, params?: GA4EventParams) => {
  try {
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", event, params);
    }
  } catch {
    // silently ignore analytics errors so they never break the UI
  }
};

/** User clicks a sign-up CTA. */
export const trackSignUp = (params?: { method?: string; location?: string }) => {
  trackEvent("sign_up", params);
};

/** User clicks a login CTA. */
export const trackLogin = (params?: { method?: string; location?: string }) => {
  trackEvent("login", params);
};

/** User initiates a checkout / subscription flow. */
export const trackBeginCheckout = (params?: { plan?: string; interval?: string; location?: string }) => {
  trackEvent("begin_checkout", params);
};

/** User completes a purchase. */
export const trackPurchase = (params?: {
  transaction_id?: string;
  value?: number;
  currency?: string;
  plan?: string;
  interval?: string;
  status?: string;
}) => {
  trackEvent("purchase", params);
};

/** Track Meta (Facebook) Pixel Purchase event. */
export const trackMetaPurchase = (params?: {
  value?: number;
  currency?: string;
  content_ids?: string[];
  content_type?: string;
  plan?: string;
}) => {
  try {
    if (typeof window !== "undefined" && window.fbq) {
      window.fbq("track", "Purchase", {
        value: params?.value,
        currency: params?.currency,
        content_ids: params?.content_ids,
        content_type: params?.content_type ?? "product",
      });
    }
  } catch {
    // silently ignore Meta Pixel errors
  }
};

/** User clicks generic content (nav links, cards, etc.). */
export const trackSelectContent = (params?: { content_type?: string; item_id?: string; location?: string }) => {
  trackEvent("select_content", params);
};

/** User submits a contact form or clicks a contact channel. */
export const trackContact = (params?: { method?: string; location?: string }) => {
  trackEvent("contact", params);
};

/** User generates a lead (e.g. demo request, trial start). */
export const trackGenerateLead = (params?: { value?: number; currency?: string; location?: string; method?: string }) => {
  trackEvent("generate_lead", params);
};

/** User performs a search. */
export const trackSearch = (params?: { search_term?: string; location?: string }) => {
  trackEvent("search", params);
};

/** User completes an onboarding step. */
export const trackOnboardingStep = (step: number, status: "start" | "complete", params?: GA4EventParams) => {
  trackEvent("onboarding_step", { step, status, ...params });
};

/** User creates an expense or income. */
export const trackExpenseCreated = (params?: { type?: "expense" | "income"; amount?: number; currency?: string; category?: string; location?: string }) => {
  trackEvent("expense_created", params);
};

/** User edits an expense or income. */
export const trackExpenseEdited = (params?: { type?: "expense" | "income"; amount?: number; currency?: string; category?: string; location?: string }) => {
  trackEvent("expense_edited", params);
};

/** User deletes an expense or income. */
export const trackExpenseDeleted = (params?: { type?: "expense" | "income"; location?: string }) => {
  trackEvent("expense_deleted", params);
};

/** User creates a category. */
export const trackCategoryCreated = (params?: { name?: string; location?: string }) => {
  trackEvent("category_created", params);
};

/** User edits a category. */
export const trackCategoryEdited = (params?: { name?: string; location?: string }) => {
  trackEvent("category_edited", params);
};

/** User deletes a category. */
export const trackCategoryDeleted = (params?: { name?: string; location?: string }) => {
  trackEvent("category_deleted", params);
};

/** User updates settings. */
export const trackSettingsUpdated = (section: string, params?: GA4EventParams) => {
  trackEvent("settings_updated", { section, ...params });
};

/** User selects a plan. */
export const trackPlanSelected = (params?: { plan?: string; interval?: string; location?: string }) => {
  trackEvent("select_plan", params);
};

/** User performs a billing action (cancel, resume, change_plan). */
export const trackBillingAction = (params?: { action?: string; plan?: string; location?: string }) => {
  trackEvent("billing_action", params);
};

/** User connects Telegram bot. */
export const trackConnectBot = (params?: { location?: string }) => {
  trackEvent("connect_bot", params);
};

/** User copies connection token. */
export const trackCopyToken = (params?: { location?: string }) => {
  trackEvent("copy_token", params);
};

/** User signs out. */
export const trackSignOut = (params?: { location?: string }) => {
  trackEvent("sign_out", params);
};

/** User initiates account deletion. */
export const trackDeleteAccount = (params?: { location?: string }) => {
  trackEvent("delete_account", params);
};

/** User changes locale / language. */
export const trackLocaleChange = (params?: { locale?: string; location?: string }) => {
  trackEvent("locale_change", params);
};

/** Convenience helper for any high-value CTA click. */
export const trackCTAClick = (action: string, label?: string, location?: string) => {
  trackEvent("cta_click", {
    action,
    label: label ?? action,
    location: location ?? "unknown",
  });
};
