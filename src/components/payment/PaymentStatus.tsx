import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { SavedCharge } from "@/types/payment";
import { CHARGE_LABELS } from "./labels";

/** Every charge on an order and where it stands. */
export function PaymentStatus({ charges, today }: { charges: SavedCharge[]; today: string }) {
  const state = (c: SavedCharge) =>
    c.status === "paid" ? `Paid ${formatDate(c.paid_at!)}` : c.status === "cancelled" ? "Cancelled" : c.due_date < today ? "Late" : "Due";
  return (
    <table className="w-full text-left">
      <thead><tr className="border-b-2 border-current"><th className="py-2 pr-4">Payment</th><th className="pr-4">Due</th><th className="pr-4">Status</th><th className="text-right">Amount</th></tr></thead>
      <tbody>
        {charges.map((c) => (
          <tr key={c.id} className="border-b border-bark/30">
            <td className="py-2 pr-4">{CHARGE_LABELS[c.kind]}{c.kind === "monthly" && ` ${c.seq}`}</td>
            <td className="pr-4 whitespace-nowrap">{formatDate(c.due_date)}</td>
            <td className={`pr-4 ${state(c) === "Late" ? "font-bold text-alarm" : ""}`}>{state(c)}</td>
            <td className="text-right tabular-nums">{formatMoney(c.amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
