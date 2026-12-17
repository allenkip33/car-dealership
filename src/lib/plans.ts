import type { Charge, ChargeKind, PaymentSettings, Plan } from "../types/payment.ts";

export interface Quote {
  plan: Plan;
  months: number | null;
  price: number;
  interest: number;
  total: number;
  charges: Charge[];
}

/** Today at the dealership as YYYY-MM-DD. Server only: browsers are given the date. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: process.env.TIME_ZONE || undefined, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Adds whole months. 31 January plus one month is the last day of February. */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
}

/** When a charge falls due, counted from the day the plan starts. */
export function dueDate(kind: ChargeKind, seq: number, start: string, holdDays: number): string {
  if (kind === "monthly") return addMonths(start, seq);
  if (kind === "balance") return addDays(start, holdDays);
  return start;
}

/** Works out exactly what a customer pays and when. All amounts are whole smallest units. */
export function makeQuote(
  price: number,
  plan: Plan,
  settings: PaymentSettings,
  start: string,
  months?: number | null,
): Quote {
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error("Price must be above zero.");

  const charge = (kind: ChargeKind, seq: number, amount: number): Charge => ({
    seq,
    kind,
    amount,
    due_date: dueDate(kind, seq, start, settings.hold_days),
  });

  if (plan === "full") {
    return { plan, months: null, price, interest: 0, total: price, charges: [charge("full", 0, price)] };
  }

  if (plan === "deposit") {
    const deposit = Math.round((price * settings.deposit_percent) / 100);
    return {
      plan,
      months: null,
      price,
      interest: 0,
      total: price,
      charges: [charge("deposit", 0, deposit), charge("balance", 1, price - deposit)],
    };
  }

  if (!months || !settings.month_options.includes(months)) {
    throw new Error("Choose one of the offered numbers of months.");
  }
  const down = Math.round((price * settings.down_payment_percent) / 100);
  const borrowed = price - down;
  const rate = settings.annual_interest_percent / 100 / 12;
  const monthly =
    rate === 0
      ? Math.floor(borrowed / months)
      : Math.round((borrowed * rate) / (1 - (1 + rate) ** -months));

  // Walk the balance down month by month so the last payment clears it exactly.
  const charges = [charge("down_payment", 0, down)];
  let balance = borrowed;
  let interest = 0;
  for (let i = 1; i <= months; i++) {
    const monthInterest = Math.round(balance * rate);
    interest += monthInterest;
    const owed = balance + monthInterest;
    const amount = i === months ? owed : Math.min(monthly, owed);
    balance = owed - amount;
    if (amount > 0) charges.push(charge("monthly", i, amount));
  }
  return { plan, months, price, interest, total: price + interest, charges };
}
