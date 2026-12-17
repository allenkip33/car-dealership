"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { send } from "@/lib/send";
import { BODY_LABELS, BODY_TYPES } from "@/types/car";

export function RequestCarForm({ currency }: { currency: string }) {
  const [state, setState] = useState<{ busy?: boolean; sent?: boolean; error?: string; fields?: Record<string, string> }>({});
  const f = state.fields ?? {};

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState({ busy: true });
    const result = await send("/api/car-requests", Object.fromEntries(new FormData(e.currentTarget)));
    setState(result.ok ? { sent: true } : result);
  }

  if (state.sent) {
    return (
      <div role="status">
        <h3 className="text-xl">Request sent</h3>
        <p className="mt-2">Our staff will look for a match and contact you by phone or email.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input label="Which car do you want?" name="wanted" hint="For example: Toyota Prado, black, diesel" error={f.wanted} />
      </div>
      <Select label="Body (optional)" name="body" defaultValue="" error={f.body}>
        <option value="">Any</option>
        {BODY_TYPES.map((b) => <option key={b} value={b}>{BODY_LABELS[b]}</option>)}
      </Select>
      <Input label="Oldest year (optional)" name="min_year" inputMode="numeric" error={f.min_year} />
      <div className="sm:col-span-2">
        <Input label={`Highest price in ${currency} (optional)`} name="max_price" inputMode="decimal" error={f.max_price} />
      </div>
      <div className="sm:col-span-2">
        <TextArea label="Anything else? (optional)" name="notes" error={f.notes} />
      </div>
      <Input label="Your name" name="name" autoComplete="name" error={f.name} />
      <Input label="Phone" name="phone" type="tel" autoComplete="tel" error={f.phone} />
      <div className="sm:col-span-2">
        <Input label="Email" name="email" type="email" autoComplete="email" error={f.email} />
      </div>
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-3 font-semibold text-alarm">{state.error}</p>}
        <Button type="submit" disabled={state.busy}>{state.busy ? "Sending request" : "Send request"}</Button>
      </div>
    </form>
  );
}
