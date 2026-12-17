"use client";

import { useActionState, useState } from "react";
import { type FormState, holdLonger, recordPayment, releaseOrder } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";

interface Props {
  orderId: string;
  /** The next unpaid charge, already written out, such as "Deposit, $1,890". */
  next?: string;
  canHold: boolean;
  canCancel: boolean;
}

const Result = ({ state }: { state: FormState }) =>
  state.error ? <p role="alert" className="font-semibold text-alarm">{state.error}</p> : state.done ? <p role="status" className="font-semibold">{state.done}</p> : null;

export function OrderActions({ orderId, next, canHold, canCancel }: Props) {
  const [paid, record, recording] = useActionState(recordPayment.bind(null, orderId), {});
  const [held, hold, holding] = useActionState(() => holdLonger(orderId), {});
  const [gone, cancel, cancelling] = useActionState(() => releaseOrder(orderId), {});
  const [sure, setSure] = useState(false);
  return (
    <div className="grid gap-5">
      {next && (
        <form action={record} className="grid gap-3">
          <p className="font-semibold">Record money received: {next}</p>
          <Select label="Paid by" name="method"><option>Bank transfer</option><option value="cash">Cash</option></Select>
          <Input label="Receipt or bank reference" name="note" maxLength={200} />
          <Button type="submit" disabled={recording}>Record payment</Button>
        </form>
      )}
      <Result state={paid} />
      {canHold && <form action={hold}><Button type="submit" look="quiet" disabled={holding}>Hold the car longer</Button></form>}
      <Result state={held} />
      {canCancel && (sure ? (
        <form action={cancel} className="grid gap-2">
          <p>The car goes back on sale if this order was holding it. Any money already paid isn't returned automatically.</p>
          <div className="flex flex-wrap gap-3"><Button type="submit" disabled={cancelling}>Cancel the order</Button><Button look="quiet" onClick={() => setSure(false)}>Keep it</Button></div>
        </form>
      ) : <button type="button" onClick={() => setSure(true)} className="min-h-11 justify-self-start underline">Cancel this order</button>)}
      <Result state={gone} />
    </div>
  );
}
