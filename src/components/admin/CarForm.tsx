"use client";

import { useActionState } from "react";
import { saveCar } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { CURRENCY, toMajor } from "@/lib/money";
import { BODY_LABELS, BODY_TYPES, type Car } from "@/types/car";

export function CarForm({ car }: { car?: Car }) {
  const [state, action, busy] = useActionState(saveCar.bind(null, car?.id ?? null), {});
  const saved: Record<string, string> = car
    ? { ...Object.fromEntries(Object.entries(car).map(([k, v]) => [k, String(v ?? "")])), price: String(toMajor(car.price)), photo_urls: car.photo_urls.join("\n"), visible: car.status === "hidden" ? "" : "on" }
    : { visible: "on", color_hex: "#d8bd7a" };
  const now = state.values ?? saved;
  const props = (name: string) => ({ name, defaultValue: now[name], error: state.fields?.[name] });
  const locked = car?.status === "reserved" || car?.status === "sold";
  return (
    <form action={action} key={JSON.stringify(now)} className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <Input label="Make" {...props("make")} />
      <Input label="Model" {...props("model")} />
      <Input label="Year" inputMode="numeric" {...props("year")} />
      <Select label="Body" {...props("body")}>{BODY_TYPES.map((b) => <option key={b} value={b}>{BODY_LABELS[b]}</option>)}</Select>
      <Input label={`Price (${CURRENCY})`} inputMode="decimal" hint="Numbers only, such as 18900" {...props("price")} />
      <Input label="Mileage (km)" inputMode="numeric" {...props("mileage_km")} />
      <Input label="Fuel" {...props("fuel")} />
      <Input label="Gearbox" {...props("transmission")} />
      <Input label="Colour name" {...props("color_name")} />
      <Input label="Colour on the 3D car" type="color" {...props("color_hex")} />
      <div className="sm:col-span-2"><TextArea label="Description" {...props("description")} /></div>
      <div className="sm:col-span-2"><TextArea label="Photo links" hint="One per line. Use https:// links, or /images/cars/name.jpg for files in public/images/cars." {...props("photo_urls")} /></div>
      <div className="sm:col-span-2"><Input label="3D file link (optional)" hint="A .glb file, such as /models/corolla.glb. Without one, the site draws the body shape." {...props("model_url")} /></div>
      {locked ? <p className="sm:col-span-2">This car is {car.status}. That changes only through its order.</p> : (
        <label className="flex min-h-11 items-center gap-3 sm:col-span-2"><input type="checkbox" name="visible" defaultChecked={now.visible === "on"} className="size-5 accent-night" />Show this car on the site</label>
      )}
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-3 font-semibold text-alarm">{state.error}</p>}
        <Button type="submit" disabled={busy}>Save car</Button>
      </div>
    </form>
  );
}
