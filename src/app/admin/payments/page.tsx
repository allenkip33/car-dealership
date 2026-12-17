import Link from "next/link";
import { markRefunded } from "@/app/admin/actions";
import { OrderActions } from "@/components/admin/OrderActions";
import { CHARGE_LABELS } from "@/components/payment/labels";
import { PaymentStatus } from "@/components/payment/PaymentStatus";
import { Button } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { chosenExtras } from "@/lib/customization";
import { formatDate } from "@/lib/dates";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { today } from "@/lib/plans";
import { type Car, carName } from "@/types/car";
import { type Order, PLAN_LABELS, type SavedCharge } from "@/types/payment";

type Row = Order & Pick<Car, "make" | "model" | "year"> & { charges: SavedCharge[]; late: boolean };
interface Refund { id: string; amount: number; note: string; method: string; provider_ref: string | null; customer_name: string; customer_phone: string }

const STATUS = { pending: "Not paid yet", active: "Being paid", paid: "Fully paid", cancelled: "Cancelled" };
const FILTERS = [["", "All"], ["ended", "Hold ended"], ["late", "Late monthly payment"]];

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireStaff();
  const { show = "" } = await searchParams;
  const now = today();
  const [orders, refunds] = await Promise.all([
    query<Row>(
      `select * from (
         select o.*, c.make, c.model, c.year,
           (select json_agg(ch order by ch.seq) from charges ch where ch.order_id = o.id) as charges,
           exists (select 1 from charges ch where ch.order_id = o.id and ch.status = 'due' and ch.due_date < $1) as late
         from orders o join cars c on c.id = o.car_id) as list
       where $2 not in ('ended','late')
          or ($2 = 'ended' and status = 'active' and hold_until < $1)
          or ($2 = 'late' and status = 'active' and plan = 'installments' and late)
       order by array_position(array['active','pending','paid','cancelled'], status), created_at desc limit 200`, [now, show]),
    query<Refund>("select p.*, o.customer_name, o.customer_phone from payments p join orders o on o.id = p.order_id where p.status = 'needs_refund' order by p.created_at"),
  ]);
  return (
    <>
      <h1 className="mb-6 text-4xl">Orders and payments</h1>
      {refunds.length > 0 && (
        <section className="mb-10 rounded-lg border-2 border-alarm p-5">
          <h2 className="text-xl">Payments to refund</h2>
          <p className="mt-1">Return the money with your payment provider or bank first, then mark it here.</p>
          <ul>
            {refunds.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 border-t border-bark/30 py-3 first:mt-3">
                <p><strong className="price">{formatMoney(r.amount)}</strong> to {r.customer_name}, {r.customer_phone}. {r.note} <span className="break-all text-sm">{r.provider_ref}</span></p>
                <form action={markRefunded}><input type="hidden" name="id" value={r.id} /><Button type="submit" look="quiet">Mark as refunded</Button></form>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav aria-label="Filter orders" className="mb-4 flex flex-wrap gap-5">
        {FILTERS.map(([id, label]) => <Link key={id} href={id ? `?show=${id}` : "?"} aria-current={show === id ? "page" : undefined} className="py-2 aria-[current]:font-bold aria-[current]:underline">{label}</Link>)}
      </nav>
      {orders.length === 0 && <p>No orders here.</p>}
      {orders.map((o) => {
        const next = o.status === "cancelled" ? undefined : o.charges.find((c) => c.status === "due");
        const ended = o.status === "active" && o.hold_until !== null && o.hold_until < now;
        const flag = ended ? "Hold ended" : o.status === "active" && o.late ? "Late" : STATUS[o.status];
        return (
          <details key={o.id} className="border-b border-bark/30">
            <summary className="py-4">
              <span className="inline-grid w-[calc(100%-2rem)] gap-x-6 align-top sm:grid-cols-[1.4fr_1fr_1fr_8rem]">
                <strong>{carName(o)}</strong><span>{o.customer_name}</span>
                <span className={ended || flag === "Late" ? "font-bold text-alarm" : ""}>{flag}</span><span className="price sm:text-right">{formatMoney(o.total)}</span>
              </span>
            </summary>
            <div className="grid gap-10 pb-8 pt-2 lg:grid-cols-[1fr_20rem]">
              <div>
                <p>{PLAN_LABELS[o.plan]}, ordered {formatDate(o.created_at)}. Reference {o.id.slice(0, 8).toUpperCase()}.{o.hold_until && ` Held until ${formatDate(o.hold_until)}.`}</p>
                <p><a className="underline" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a>, <a className="underline" href={`mailto:${o.customer_email}`}>{o.customer_email}</a></p>
                {chosenExtras(o.extras).length > 0 && <p>Extras: {chosenExtras(o.extras).map((e) => e.name).join(", ")}</p>}
                <p className="mb-5"><Link className="underline" href={`/orders/${o.id}`}>Customer's order page</Link></p>
                <PaymentStatus charges={o.charges} today={now} />
              </div>
              <OrderActions
                orderId={o.id}
                next={next && `${CHARGE_LABELS[next.kind]}, ${formatMoney(next.amount)}`}
                canHold={o.status === "active" && o.plan === "deposit"}
                canCancel={o.status === "pending" || o.status === "active"}
              />
            </div>
          </details>
        );
      })}
    </>
  );
}
