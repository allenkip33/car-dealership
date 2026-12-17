import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { type Car, carName } from "@/types/car";
import { CarSilhouette } from "./CarSilhouette";

export function CarCard({ car }: { car: Car }) {
  return (
    <li className="group relative">
      <div className="relative flex aspect-[2/1] items-end overflow-hidden border-b-4 border-night transition-colors group-hover:border-bark">
        {car.photo_urls[0] ? (
          // Photos can live on any site, so this skips the image optimiser and its fixed list of hosts.
          <img src={car.photo_urls[0]} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <CarSilhouette body={car.body} color={car.color_hex} className="w-full" />
        )}
        {car.status === "reserved" && <p className="absolute left-0 top-0 rounded bg-night px-3 py-1 font-semibold text-pale">Reserved</p>}
      </div>
      <h3 className="mt-4 text-xl">
        <Link href={`/cars/${car.id}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{carName(car)}</Link>
      </h3>
      <p>{car.mileage_km.toLocaleString("en")} km, {car.fuel.toLowerCase()}, {car.transmission.toLowerCase()}</p>
      <p className="price mt-1 text-2xl">{formatMoney(car.price)}</p>
    </li>
  );
}
