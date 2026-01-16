import Link from "next/link";
import React from "react";

export default function Footer() {
  return (
    <footer className="py-12 border-t border-white/10 relative z-10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-semibold">
          <div className="bg-gradient-to-tr from-primary to-secondary h-8 w-8 rounded-lg flex items-center justify-center">
            <span className="text-white text-lg font-bold">E</span>
          </div>
          <span>Expenselizer</span>
        </div>

        <div className="flex gap-8 text-sm text-muted-foreground">
          <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
            Privacy
          </Link>
          <Link href="/terms-and-condition" className="hover:text-foreground transition-colors">
            Terms
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">
            Contact
          </Link>
        </div>

        <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} Expenselizer. All rights reserved.</div>
      </div>
    </footer>
  );
}
