import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Transactions | Expenselizer",
  description: "View and manage all your expense transactions.",
});

export default function TransactionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
