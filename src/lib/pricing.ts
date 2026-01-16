export interface IPricingPlanProps {
  id: string;
  name: string;
  prices: {
    month: { amount: number; productId: string };
    year: { amount: number; productId: string };
  }
  features: {
    id: "telegram_logging" | "expense_limit" | "advanced_analytics" | "history" | "categories";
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
      month: { amount: 0.99, productId: "pdt_0NVPn1r2OB0IG49L8SJl7" },
      year: { amount: (0.99 * 12) * 0.8, productId: "pdt_0NVPnHGJlNcntWsFmFEe0" }
    },
    features: [
      { value: true, id: "telegram_logging", name: "Telegram Expense Logging", description: "Log expenses instantly using the Expenselizer Telegram bot." },
      { value: 100, id: "expense_limit", name: "Expenses / Month", description: "Track up to 100 expenses every month." },
      { value: false, id: "history", name: "Expense History", description: "Get a monthly overview of your spending habits.", },
      { value: 10, id: "categories", name: "Expense Categories", description: "Organize your expenses into up to 10 different categories." },
    ],
    isPopular: false
  },
  {
    id: "pro",
    name: "Pro",
    isPopular: true,
    prices: {
      month: { amount: 4.99, productId: "pdt_0NV0NCxPjxDiMvmJ4LbeX" },
      year: { amount: (4.99 * 12) * 0.8, productId: "pdt_0NV0NGC45Av5h2sJqBB8M" }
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