import Link from "next/link";
import { SHOP_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-night">
      <div className="hairline" />
      <div className="wrap flex flex-wrap items-baseline justify-between gap-4 py-10 text-pale/70">
        <p className="font-display text-xl text-pale">{SHOP_NAME}</p>
        <nav aria-label="More" className="flex gap-6">
          <Link href="/cars" className="hover:text-glow">Cars</Link>
          <Link href="/request-car" className="hover:text-glow">Ask for a car</Link>
          <Link href="/admin" className="hover:text-glow">Staff</Link>
        </nav>
      </div>
    </footer>
  );
}
