import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Billing | Expenselizer",
  description: "Manage your subscription and billing details.",
});

export default function BillingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
