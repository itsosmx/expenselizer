import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Sign Up | Expenselizer",
  description: "Create a new Expenselizer account and start tracking your expenses today.",
});

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
