import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CHARGE_LABELS } from "@/components/payment/labels";
import { PayButton } from "@/components/payment/PayButton";
import { PaymentStatus } from "@/components/payment/PaymentStatus";
import { chosenExtras } from "@/lib/customization";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { getOrder, getSettings } from "@/lib/orders";
import { getProvider } from "@/lib/payments";
import { today } from "@/lib/plans";
import { carName } from "@/types/car";
import { PLAN_LABELS } from "@/types/payment";

// The address is the key to this page, so keep it out of search engines and outgoing links.
export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false }, referrer: "no-referrer" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ problem?: string }>;
}

export default async function OrderPage({ params, searchParams }: Props) {
  const [found, settings, { problem }] = await Promise.all([params.then((p) => getOrder(p.id)), getSettings(), searchParams]);
  if (!found) notFound();
  const { order, car, charges } = found;
  const taken = order.status === "pending" && car.status !== "available";
  const next = order.status === "cancelled" || taken ? undefined : charges.find((c) => c.status === "due");
  const extras = chosenExtras(order.extras);
  const status = taken
    ? "Someone else has taken this car, so this order can't be paid."
    : {
        pending: "Waiting for your first payment. The car stays on sale until it arrives.",
        active: order.plan === "deposit" ? `The car is held for you until ${formatDate(order.hold_until!)}.` : "The car is yours. Monthly payments are under way.",
        paid: "Fully paid.",
        cancelled: "This order was cancelled.",
      }[order.status];
  return (
    <div className="on-pale min-h-full py-12">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_24rem]">
        <div>
          <h1 className="text-4xl">Your {carName(car)}</h1>
          <p className="mt-4 text-lg">{status}</p>
          <p className="mb-10 mt-2">{PLAN_LABELS[order.plan]}, {formatMoney(order.total)} in total{extras.length > 0 && `, with ${extras.map((e) => e.name.toLowerCase()).join(", ")}`}.</p>
          <PaymentStatus charges={charges} today={today()} />
        </div>
        <aside className="grid h-fit gap-6">
          {next && (
            <section className="rounded-lg bg-ivory p-6">
              <h2 className="text-xl">{CHARGE_LABELS[next.kind]}</h2>
              <p className="price my-2 text-3xl">{formatMoney(next.amount)}</p>
              <p className="mb-5">Due {formatDate(next.due_date)}</p>
              {problem && <p role="alert" className="mb-4 font-semibold text-alarm">The payment page couldn't be opened. You have not been charged. Try again.</p>}
              {getProvider() && <PayButton orderId={order.id} label={`Pay ${formatMoney(next.amount)}`} />}
              <h3 className="mt-6">Pay by bank transfer or cash</h3>
              <p className="mt-1 whitespace-pre-line">{settings.bank_details || "Contact our staff to arrange it."}</p>
              <p className="mt-2">Give this reference: <strong>{order.id.slice(0, 8).toUpperCase()}</strong></p>
            </section>
          )}
          <p>Save the link to this page. It's how you come back to see your order and make payments, so share it only with people you trust.</p>
        </aside>
      </div>
    </div>
  );
}
