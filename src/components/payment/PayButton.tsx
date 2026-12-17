"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { send } from "@/lib/send";

export function PayButton({ orderId, label }: { orderId: string; label: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  async function pay() {
    setState({ busy: true });
    const result = await send<{ url: string }>("/api/payments", { orderId });
    if (result.ok) window.location.href = result.data.url;
    else setState({ error: result.error });
  }
  return (
    <div>
      <Button onClick={pay} disabled={state.busy}>{state.busy ? "Opening payment page" : label}</Button>
      {state.error && <p role="alert" className="mt-3 font-semibold text-alarm">{state.error}</p>}
    </div>
  );
}
