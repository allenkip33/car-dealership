import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import type { CarSearch } from "@/lib/cars";
import { CURRENCY } from "@/lib/money";
import { BODY_LABELS, BODY_TYPES } from "@/types/car";

/** A plain form, so a search has its own address that can be shared or bookmarked. */
export function CarFilters({ search }: { search: CarSearch }) {
  const active = search.q || search.body || search.max || search.sort !== "newest";
  return (
    <form action="/cars" className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" key={JSON.stringify(search)}>
      <Input label="Make, model or year" name="q" type="search" defaultValue={search.q} />
      <Select label="Body" name="body" defaultValue={search.body ?? ""}>
        <option value="">Any</option>
        {BODY_TYPES.map((b) => <option key={b} value={b}>{BODY_LABELS[b]}</option>)}
      </Select>
      <Input label={`Highest price (${CURRENCY})`} name="max" type="number" min={1} inputMode="numeric" defaultValue={search.max} />
      <Select label="Order" name="sort" defaultValue={search.sort}>
        <option value="newest">Newest first</option>
        <option value="price-low">Lowest price</option>
        <option value="price-high">Highest price</option>
        <option value="mileage">Lowest mileage</option>
      </Select>
      <div className="flex items-center gap-4">
        <Button type="submit">Show cars</Button>
        {active && <Link href="/cars" className="underline">Clear</Link>}
      </div>
    </form>
  );
}
