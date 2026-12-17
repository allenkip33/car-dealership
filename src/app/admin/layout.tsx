import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { isStaff } from "@/lib/auth";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Staff", robots: { index: false, follow: false } };

const LINKS = [["/admin", "Today"], ["/admin/cars", "Cars"], ["/admin/payments", "Orders and payments"], ["/admin/requests", "Car requests"], ["/admin/settings", "Settings"]];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="on-ivory min-h-full pb-16">
      {(await isStaff()) && (
        <div className="bg-walnut text-pale [--focus:var(--color-glow)]">
          <nav aria-label="Staff" className="wrap flex flex-wrap items-center gap-x-6">
            {LINKS.map(([href, label]) => <Link key={href} href={href} className="py-3 hover:text-glow">{label}</Link>)}
            <form action={signOut} className="ml-auto"><button className="py-3 underline">Sign out</button></form>
          </nav>
        </div>
      )}
      <div className="wrap pt-10">{children}</div>
    </div>
  );
}
