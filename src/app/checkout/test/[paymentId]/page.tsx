import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { confirmPayment, failPayment } from "@/lib/orders";
import { testPaymentsOn } from "@/lib/payments";

export const metadata: Metadata = { title: "Test payment" };

/** Stands in for a real payment page. It doesn't exist on a live site. */
export default async function TestPaymentPage({ params }: { params: Promise<{ paymentId: string }> }) {
  if (!testPaymentsOn()) notFound();
  const { paymentId } = await params;
  const [payment] = await query<{ id: string; order_id: string; amount: number }>("select * from payments where id::text = $1", [paymentId]);
  if (!payment) notFound();

  async function finish(form: FormData) {
    "use server";
    if (!testPaymentsOn()) notFound();
    if (form.get("result") === "approve") await confirmPayment(payment.id, payment.amount, `test_${payment.id}`);
    else await failPayment(payment.id);
    redirect(`/checkout/success?order=${payment.order_id}&payment=${payment.id}`);
  }
  return (
    <div className="on-ivory min-h-full py-16">
      <form action={finish} className="wrap">
        <h1 className="text-4xl">Test payment</h1>
        <p className="mt-4 max-w-prose">No real money moves here. Choose how this payment should turn out.</p>
        <p className="price my-6 text-4xl">{formatMoney(payment.amount)}</p>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" name="result" value="approve">Approve payment</Button>
          <Button type="submit" look="quiet" name="result" value="decline">Decline payment</Button>
        </div>
      </form>
    </div>
  );
}
