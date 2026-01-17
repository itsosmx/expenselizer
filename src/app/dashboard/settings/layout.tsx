import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Settings | Expenselizer",
  description: "Configure your account and application settings.",
});

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
