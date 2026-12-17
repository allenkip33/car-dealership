import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckAgain } from "@/components/payment/CheckAgain";
import { ButtonLink } from "@/components/ui/Button";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { getOrder } from "@/lib/orders";
import { carName } from "@/types/car";
import type { PaymentStatus } from "@/types/payment";

export const metadata: Metadata = { title: "Your payment" };

/** Arriving here proves nothing: what it says comes only from the confirmed payment record. */
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string; payment?: string }> }) {
  const { order: orderId = "", payment: paymentId = "" } = await searchParams;
  const found = await getOrder(String(orderId));
  if (!found) notFound();
  const [payment] = await query<{ amount: number; status: PaymentStatus }>(
    "select amount, status from payments where order_id = $1 and id::text = $2", [found.order.id, String(paymentId)]);
  if (!payment) notFound();
  const name = carName(found.car);
  const message: Record<PaymentStatus, [string, string]> = {
    pending: ["Confirming your payment", "This usually takes a few seconds. The page updates by itself, and it's safe to close it."],
    succeeded: [
      "Payment received",
      found.order.status === "paid" ? `The ${name} is fully paid.` : found.order.plan === "deposit" ? `The ${name} is reserved for you.` : `The ${name} is yours to pay off month by month.`,
    ],
    failed: ["The payment didn't go through", "You can try again from your order page."],
    needs_refund: ["We'll refund this payment", "The car or order changed before your payment arrived, so we can't use it. Our staff have been told."],
    refunded: ["Payment refunded", "This payment has been returned to you."],
  };
  const [title, text] = message[payment.status];
  return (
    <div className="on-pale min-h-full py-16">
      <div className="wrap" role="status">
        {payment.status === "pending" && <CheckAgain />}
        <h1 className="text-4xl">{title}</h1>
        <p className="price mt-4 text-3xl">{formatMoney(payment.amount)}</p>
        <p className="mb-8 mt-4 max-w-prose text-lg">{text}</p>
        <ButtonLink href={`/orders/${found.order.id}`}>See your order</ButtonLink>
      </div>
    </div>
  );
}
