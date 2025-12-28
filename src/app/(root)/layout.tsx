import Header from "@/components/blocks/header";
import React from "react";

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <Header />
      {children}
    </div>
  );
}
