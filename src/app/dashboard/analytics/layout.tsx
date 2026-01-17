import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Analytics | Expenselizer",
  description: "Analyze your spending habits and financial health.",
});

export default function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
