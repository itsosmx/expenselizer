import Footer from "@/components/blocks/footer";
import Header from "@/components/blocks/header";
import React from "react";

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <Header />
      {children}
      <Footer />
    </main>
  );
}
