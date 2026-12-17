import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Payment not made" };

export default async function CancelledPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const found = await getOrder(String((await searchParams).order ?? ""));
  if (!found) notFound();
  return (
    <div className="on-pale min-h-full py-16">
      <div className="wrap">
        <h1 className="text-4xl">You left before paying</h1>
        <p className="mb-8 mt-4 max-w-prose text-lg">You haven't been charged. Your order is saved, so you can pay when you're ready.</p>
        <ButtonLink href={`/orders/${found.order.id}`}>Go to your order</ButtonLink>
      </div>
    </div>
  );
}
