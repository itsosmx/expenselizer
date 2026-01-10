"use client";
import * as React from "react";
import { useRouter } from "next/navigation";

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  React.useEffect(() => {
    const { style } = document.documentElement;
    const previousOverflow = style.overflow;
    style.overflow = "hidden"; // lock background scroll while modal is open

    return () => {
      style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => router.back()}
        aria-hidden
      />
      <div className="z-50 w-full max-w-7xl rounded-2xl bg-background shadow-2xl">{children}</div>
    </div>
  );
}
