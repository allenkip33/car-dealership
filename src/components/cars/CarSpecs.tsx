import { BODY_LABELS, type Car } from "@/types/car";

export function CarSpecs({ car }: { car: Car }) {
  const rows = [
    ["Year", car.year],
    ["Mileage", `${car.mileage_km.toLocaleString("en")} km`],
    ["Body", BODY_LABELS[car.body]],
    ["Fuel", car.fuel],
    ["Gearbox", car.transmission],
    ["Colour", car.color_name],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-t border-pale/15 pt-8 sm:grid-cols-3">
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt className="text-sm text-pale/60">{name}</dt>
          <dd className="text-xl text-ivory">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
