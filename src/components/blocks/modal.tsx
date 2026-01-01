"use client";

import { XIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div className="fixed w-screen h-screen top-0 left-0 bg-black/50 flex items-center justify-center backdrop-blur-xl z-50 overflow-auto">
      <div className="w-full max-w-7xl">{children}</div>
    </div>
  );
}
