"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input, TextArea } from "@/components/ui/Input";
import type { PaymentSettings } from "@/types/payment";

export function SettingsForm({ settings }: { settings: PaymentSettings }) {
  const [state, action, busy] = useActionState(saveSettings, {});
  const now: Record<string, unknown> = state.values ?? { ...settings, month_options: settings.month_options.join(", ") };
  const props = (name: string) => ({ name, defaultValue: String(now[name] ?? ""), error: state.fields?.[name] });
  return (
    <form action={action} key={JSON.stringify(now)} className="grid max-w-2xl gap-5 sm:grid-cols-2">
      <Input label="Deposit (% of price)" inputMode="decimal" {...props("deposit_percent")} />
      <Input label="Days a deposit holds a car" inputMode="numeric" {...props("hold_days")} />
      <Input label="Down payment (% of price)" inputMode="decimal" {...props("down_payment_percent")} />
      <Input label="Yearly interest (%)" inputMode="decimal" {...props("annual_interest_percent")} />
      <div className="sm:col-span-2"><Input label="Numbers of months offered" hint="Separate with commas, such as 12, 24, 36" {...props("month_options")} /></div>
      <div className="sm:col-span-2"><TextArea label="Bank transfer details" hint="Customers see this on their order page." {...props("bank_details")} /></div>
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-3 font-semibold text-alarm">{state.error}</p>}
        {state.done && <p role="status" className="mb-3 font-semibold">{state.done}</p>}
        <Button type="submit" disabled={busy}>Save settings</Button>
      </div>
    </form>
  );
}
