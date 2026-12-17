"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { swap } from "@/animations/pageTransitions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { chosenExtras, extrasPrice } from "@/lib/customization";
import { formatMoney } from "@/lib/money";
import { makeQuote } from "@/lib/plans";
import { send } from "@/lib/send";
import type { Customization } from "@/types/customization";
import { PLAN_LABELS, PLANS, type PaymentSettings, type Plan } from "@/types/payment";
import { PaymentSummary } from "./PaymentSummary";

interface Props {
  carId: number;
  carPrice: number;
  extras: Customization;
  settings: PaymentSettings;
  startDate: string;
  onlinePayments: boolean;
}

export function PaymentForm({ carId, carPrice, extras, settings, startDate, onlinePayments }: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>("full");
  const [months, setMonths] = useState(settings.month_options[0]);
  const [online, setOnline] = useState(onlinePayments);
  const [state, setState] = useState<{ busy?: boolean; error?: string; fields?: Record<string, string> }>({});

  const price = carPrice + extrasPrice(extras);
  const quoteFor = (p: Plan) => makeQuote(price, p, settings, startDate, p === "installments" ? months : null);
  const quote = quoteFor(plan);
  const about: Record<Plan, string> = {
    full: "One payment and the car is yours.",
    deposit: `Pay ${settings.deposit_percent}% now. We hold the car for ${settings.hold_days} days while you pay the rest.`,
    installments: `Pay ${settings.down_payment_percent}% now and the rest each month at ${settings.annual_interest_percent}% yearly interest.`,
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!form.get("agree")) return setState({ error: "Tick the box to agree to the payments shown." });
    setState({ busy: true });
    const order = await send<{ orderId: string }>("/api/orders", {
      carId, plan, months: quote.months, extras, expectedTotal: quote.total,
      name: form.get("name"), email: form.get("email"), phone: form.get("phone"),
    });
    if (!order.ok) return setState(order);
    const orderPage = `/orders/${order.data.orderId}`;
    if (!online) return router.push(orderPage);
    const payment = await send<{ url: string }>("/api/payments", { orderId: order.data.orderId });
    // The order exists either way; its page lets them try the payment again.
    window.location.href = payment.ok ? payment.data.url : `${orderPage}?problem=1`;
  }

  const choice = "flex items-start gap-3 rounded-md border-2 border-bark/40 p-4 has-checked:border-night has-checked:bg-ivory has-focus-visible:outline-3 has-focus-visible:outline-alarm";
  const f = state.fields ?? {};
  return (
    <form onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-[1fr_24rem]">
      <div className="grid content-start gap-10">
        <fieldset>
          <legend className="mb-4 text-2xl font-bold">How do you want to pay?</legend>
          <div className="grid gap-3">
            {PLANS.map((p) => (
              <label key={p} className={choice}>
                <input type="radio" name="plan" checked={plan === p} onChange={() => setPlan(p)} className="mt-1 size-5 accent-night" />
                <span className="flex-1"><strong className="block text-lg">{PLAN_LABELS[p]}</strong>{about[p]}</span>
                <span className="price text-right text-lg">{formatMoney(quoteFor(p).charges[0].amount)}<span className="block text-sm font-normal tracking-normal [font-stretch:100%]">now</span></span>
              </label>
            ))}
          </div>
          <AnimatePresence initial={false}>
            {plan === "installments" && (
              <motion.fieldset variants={swap} initial="hidden" animate="shown" exit="hidden" className="overflow-hidden">
                <legend className="sr-only">Number of months</legend>
                <div className="flex flex-wrap gap-3 pt-4">
                  {settings.month_options.map((m) => (
                    <label key={m} className="flex min-h-11 items-center rounded-md border-2 border-bark/40 px-4 font-semibold has-checked:border-night has-checked:bg-night has-checked:text-pale has-focus-visible:border-alarm">
                      <input type="radio" name="months" checked={months === m} onChange={() => setMonths(m)} className="sr-only" />{m} months
                    </label>
                  ))}
                </div>
              </motion.fieldset>
            )}
          </AnimatePresence>
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-2xl font-bold">Your details</legend>
          <Input label="Full name" name="name" autoComplete="name" error={f.name} />
          <Input label="Phone" name="phone" type="tel" autoComplete="tel" error={f.phone} />
          <div className="sm:col-span-2"><Input label="Email" name="email" type="email" autoComplete="email" error={f.email} /></div>
        </fieldset>

        {onlinePayments && (
          <fieldset>
            <legend className="mb-4 text-2xl font-bold">Where do you want to pay?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={choice}><input type="radio" name="where" checked={online} onChange={() => setOnline(true)} className="mt-1 size-5 accent-night" /><span><strong className="block">Online</strong>On a secure payment page.</span></label>
              <label className={choice}><input type="radio" name="where" checked={!online} onChange={() => setOnline(false)} className="mt-1 size-5 accent-night" /><span><strong className="block">Bank transfer or cash</strong>Our staff confirm it when it arrives.</span></label>
            </div>
          </fieldset>
        )}
      </div>

      <aside className="h-fit rounded-lg bg-walnut p-6 text-pale [--focus:var(--color-glow)] lg:sticky lg:top-6">
        <PaymentSummary quote={quote} carPrice={carPrice} extras={chosenExtras(extras)} />
        <label className="mt-6 flex items-start gap-3 text-sm">
          <input type="checkbox" name="agree" className="mt-0.5 size-5 shrink-0 accent-glow" />
          I agree to pay {formatMoney(quote.total)} in total, on the dates shown.
        </label>
        {state.error && <p role="alert" className="mt-4 rounded bg-ivory p-3 font-semibold text-alarm">{state.error}</p>}
        <button type="submit" disabled={state.busy} className="btn mt-4 w-full bg-glow text-night hover:shadow-[0_0_2rem_rgb(255_193_56/0.45)]">
          {state.busy ? "One moment" : online ? `Pay ${formatMoney(quote.charges[0].amount)}` : "Place order"}
        </button>
        {!online && <p className="mt-3 text-sm">The car stays on sale until your first payment arrives.</p>}
      </aside>
    </form>
  );
}
