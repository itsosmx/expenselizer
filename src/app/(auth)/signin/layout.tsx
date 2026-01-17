import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Sign In | Expenselizer",
  description: "Sign in to your Expenselizer account to manage your expenses.",
});

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
