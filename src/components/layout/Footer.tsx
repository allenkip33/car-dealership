import Link from "next/link";
import { SHOP_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-pale/15 bg-night">
      <div className="wrap flex flex-wrap justify-between gap-4 py-8 text-pale/80">
        <p>{SHOP_NAME}</p>
        <Link href="/admin" className="hover:text-glow">Staff</Link>
      </div>
    </footer>
  );
}
