import { chosenExtras, extrasPrice } from "@/lib/customization";
import { formatMoney } from "@/lib/money";
import type { Customization } from "@/types/customization";

export function PriceSummary({ carPrice, pick }: { carPrice: number; pick: Customization }) {
  return (
    <dl className="grid gap-1" aria-live="polite">
      <Row name="Car" amount={carPrice} />
      {chosenExtras(pick).map((o) => <Row key={o.id + o.name} name={o.name} amount={o.price} />)}
      <div className="mt-2 flex items-baseline justify-between gap-4 border-t-2 border-current pt-2">
        <dt className="font-bold">Total</dt>
        <dd className="price text-2xl">{formatMoney(carPrice + extrasPrice(pick))}</dd>
      </div>
    </dl>
  );
}

const Row = ({ name, amount }: { name: string; amount: number }) => (
  <div className="flex justify-between gap-4"><dt>{name}</dt><dd className="price">{formatMoney(amount)}</dd></div>
);
