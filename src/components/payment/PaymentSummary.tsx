import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Quote } from "@/lib/plans";
import type { CustomOption } from "@/types/customization";
import { CHARGE_LABELS } from "./labels";

/** Everything the customer agrees to: the full cost, and each amount with its date. */
export function PaymentSummary({ quote, carPrice, extras }: { quote: Quote; carPrice: number; extras: CustomOption[] }) {
  const [first, ...later] = quote.charges;
  const line = (name: string, amount: number) => (
    <div key={name} className="flex justify-between gap-4"><dt>{name}</dt><dd className="price">{formatMoney(amount)}</dd></div>
  );
  return (
    <div aria-live="polite">
      <dl className="grid gap-1">
        {line("Car", carPrice)}
        {extras.map((o) => line(o.name, o.price))}
        {quote.plan === "installments" && line("Interest", quote.interest)}
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-current pt-2">
          <dt className="font-bold">Total you pay</dt><dd className="price text-xl">{formatMoney(quote.total)}</dd>
        </div>
      </dl>
      <div className="mt-6 flex items-baseline justify-between gap-4 text-glow">
        <p className="text-lg font-bold">{first.kind === "full" ? "Pay now" : `${CHARGE_LABELS[first.kind]} now`}</p>
        <p className="price text-3xl">{formatMoney(first.amount)}</p>
      </div>
      {later.length === 1 && <p className="mt-2">Then {formatMoney(later[0].amount)} by {formatDate(later[0].due_date)}.</p>}
      {later.length > 1 && (
        <details className="mt-3">
          <summary className="py-2 font-semibold">Then {formatMoney(later[0].amount)} a month for {later.length} months. See every date</summary>
          <ol className="mt-1 max-h-72 overflow-y-auto" tabIndex={0} aria-label="Monthly payments">
            {later.map((c) => (
              <li key={c.seq} className="flex justify-between gap-4 border-t border-pale/20 py-1.5 pr-3"><span>{formatDate(c.due_date)}</span><span className="tabular-nums">{formatMoney(c.amount)}</span></li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
