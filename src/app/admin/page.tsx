import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { query } from "@/lib/db";
import { today } from "@/lib/plans";

export default async function AdminHome() {
  await requireStaff();
  const [n] = await query<{ requests: number; refunds: number; holds: number; late: number; for_sale: number }>(
    `select (select count(*) from car_requests where status = 'new') as requests,
            (select count(*) from payments where status = 'needs_refund') as refunds,
            (select count(*) from orders where status = 'active' and hold_until < $1) as holds,
            (select count(distinct order_id) from charges c join orders o on o.id = c.order_id
              where o.status = 'active' and o.plan = 'installments' and c.status = 'due' and c.due_date < $1) as late,
            (select count(*) from cars where status = 'available') as for_sale`, [today()]);
  const items = [
    { count: n.refunds, text: "payments to refund", href: "/admin/payments" },
    { count: n.holds, text: "deposit holds that have ended", href: "/admin/payments?show=ended" },
    { count: n.late, text: "orders with a late monthly payment", href: "/admin/payments?show=late" },
    { count: n.requests, text: "new car requests", href: "/admin/requests" },
  ].filter((i) => i.count > 0);
  return (
    <>
      <h1 className="text-4xl">Today</h1>
      <p className="mb-8 mt-3">{n.for_sale} cars are on sale.</p>
      {items.length ? (
        <ul className="max-w-2xl">
          {items.map((i) => (
            <li key={i.text} className="border-b border-bark/30">
              <Link href={i.href} className="flex items-baseline gap-4 py-4 hover:underline"><span className="price w-14 text-right text-3xl">{i.count}</span><span className="text-lg">{i.text}</span></Link>
            </li>
          ))}
        </ul>
      ) : <p className="text-lg">Nothing needs your attention.</p>}
    </>
  );
}
