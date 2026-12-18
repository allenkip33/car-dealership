import Link from "next/link";
import { SHOP_NAME } from "@/lib/site";

const nav = "relative py-2 after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-glow after:transition-transform after:duration-500 hover:text-ivory hover:after:scale-x-100";

/** Floats over the photo on the home page, and sits on the dark everywhere else. */
export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-pale/10 bg-night/75 backdrop-blur-md">
      <div className="wrap flex min-h-18 flex-wrap items-center justify-between gap-x-8 py-2">
        <Link href="/" className="font-display text-2xl tracking-tight text-ivory">{SHOP_NAME}</Link>
        <nav aria-label="Main" className="flex gap-7">
          <Link href="/cars" className={nav}>Cars</Link>
          <Link href="/request-car" className={nav}>Ask for a car</Link>
        </nav>
      </div>
    </header>
  );
}
