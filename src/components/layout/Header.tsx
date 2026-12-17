import Link from "next/link";
import { SHOP_NAME } from "@/lib/site";

export function Header() {
  return (
    <header className="relative z-20 border-b border-pale/15 bg-night">
      <div className="wrap flex min-h-18 flex-wrap items-center justify-between gap-x-8 py-2">
        <Link href="/" className="text-lg font-bold tracking-tight [font-stretch:125%]">{SHOP_NAME}</Link>
        <nav aria-label="Main" className="flex gap-6">
          <Link href="/cars" className="py-2 hover:text-glow">Cars</Link>
          <Link href="/request-car" className="py-2 hover:text-glow">Ask for a car</Link>
        </nav>
      </div>
    </header>
  );
}
