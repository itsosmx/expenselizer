import { constructMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Contact Us | Expenselizer",
  description: "Get in touch with the Expenselizer team for support, questions, or feedback.",
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
