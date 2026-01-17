import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Categories | Expenselizer",
  description: "Manage expense categories.",
});

export default function CategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
