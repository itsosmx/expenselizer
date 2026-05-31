export interface IPricingPlanProps {
  id: string;
  name: string;
  prices: {
    month: { amount: number; productId: string };
    year: { amount: number; productId: string };
  }
  features: {
    id: "telegram_logging" | "expense_limit" | "advanced_analytics" | "history" | "categories" | "ai_logging" | "manual_logging";
    name: string;
    description: string;
    value: boolean | number
  }[]
  isPopular?: boolean;
}


export const PricingPlans: IPricingPlanProps[] = [
  {
    id: "basic",
    name: "Basic",
    prices: {
      month: { amount: 3, productId: process.env.NODE_ENV === "development" ? "pdt_0NfzSsVAACaf2Mo7zMUKF" : "pdt_0NXDJWNj9VPRCQm4fI3eF" },
      year: { amount: (3 * 12) * 0.8, productId: process.env.NODE_ENV === "development" ? "pdt_0NfzSsVAACaf2Mo7zMUKF" : "pdt_0NXDJckQL0sMGMrWgh8SJ" }
    },
    features: [
      { value: true, id: "telegram_logging", name: "Telegram Expense Logging", description: "Log expenses instantly using the Expenselizer Telegram bot." },
      { value: 250, id: "expense_limit", name: "Expenses / Month", description: "Track up to 250 expenses every month." },
      { value: false, id: "history", name: "Expense History", description: "Only available for one month.", },
      { value: 10, id: "categories", name: "Expense Categories", description: "Organize your expenses into up to 10 different categories." },
      // { value: true, id: "manual_logging", name: "Manual Logging", description: "Log expenses manually without AI assistance." }
    ],
    isPopular: false
  },
  {
    id: "pro",
    name: "Pro",
    isPopular: true,
    prices: {
      month: { amount: 9.99, productId: process.env.NODE_ENV === "development" ? "pdt_0NfzT0Vz0fdCuLgPGFhji" : "pdt_0NXDJg50bdH5K4rgHLFMB" },
      year: { amount: (9.99 * 12) * 0.8, productId: process.env.NODE_ENV === "development" ? "pdt_0NfzT0Vz0fdCuLgPGFhji" : "pdt_0NXDJjy9MvSK4fQ81GMDj" }
    },
    features: [
      { value: true, id: "telegram_logging", name: "Telegram Expense Logging", description: "Log expenses instantly using the Expenselizer Telegram bot." },
      { value: true, id: "expense_limit", name: "Expenses / Month", description: "Log and track an unlimited number of expenses." },
      {
        id: "advanced_analytics",
        name: "Advanced Analytics",
        description: "Gain deeper insights with detailed reports and trends.",
        value: true
      },
      {
        id: "history",
        name: "Full Expense History",
        description: "Access your complete expense history without limits.",
        value: true
      },
      { value: 100, id: "categories", name: "Expense Categories", description: "Organize your expenses into up to 10 different categories." },
      // { value: true, id: "ai_logging", name: "AI-Powered Logging", description: "Just chat what you spent and let our AI do the rest. Available in English, Spanish, and French." }
    ]
  }
] as const;


export function getFeatureUsageLimit(planId: string, featureId: string): number | boolean {
  const plan = PricingPlans.find((p) => p.id === planId);
  if (!plan) return false;
  const feature = plan.features.find((f) => f.id === featureId);
  if (!feature) return false;
  return feature.value;
}

export function isFeatureUsageExceeded(productId: string, featureId: IPricingPlanProps["features"][number]["id"], currentUsage?: number | boolean): boolean {
  const plan = PricingPlans.find((p) => p.prices.month.productId === productId || p.prices.year.productId === productId);
  if (!plan) return false;

  const limit = getFeatureUsageLimit(plan.id, featureId);
  if (typeof limit === "number" && typeof currentUsage === "number") {
    return currentUsage > limit;
  }
  if (typeof limit === "boolean") {
    return !limit;
  }
  return true;
}

export function getPlanByProductId(productId: string): IPricingPlanProps | null {
  const plan = PricingPlans.find((p) => p.prices.month.productId === productId || p.prices.year.productId === productId);
  return plan || null;
}