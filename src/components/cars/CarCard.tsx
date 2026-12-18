import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { type Car, carName } from "@/types/car";
import { PhotoCredit, sized } from "./PhotoCredit";

export function CarCard({ car }: { car: Car }) {
  const photo = car.photo_urls[0];
  return (
    <li className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-walnut shadow-[0_1.5rem_3rem_-1.5rem_rgb(0_0_0/0.7)]">
        {photo ? (
          // Photos come from other sites, so this skips the image optimiser and its fixed list of hosts.
          <img src={sized(photo, 900)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-[1400ms] ease-out-soft group-hover:scale-[1.045]" />
        ) : (
          <p className="grid size-full place-items-center text-pale/70">No photo yet</p>
        )}
        <div className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_0_1px_rgb(232_213_166/0.12)] transition-shadow duration-500 group-hover:shadow-[inset_0_0_0_1px_rgb(244_185_66/0.6)]" />
        {car.status === "reserved" && <p className="absolute left-3 top-3 rounded-full bg-night/85 px-3 py-1 text-sm font-semibold text-glow backdrop-blur">Reserved</p>}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="text-xl text-ivory">
          <Link href={`/cars/${car.id}`} className="after:absolute after:inset-0">{car.make} {car.model}</Link>
        </h3>
        <p className="price shrink-0 text-xl text-glow">{formatMoney(car.price)}</p>
      </div>
      <p className="mt-1 text-pale/75">{car.year}, {car.color_name.toLowerCase()}, {car.mileage_km.toLocaleString("en")} km, {car.transmission.toLowerCase()}</p>
      <span className="sr-only">{carName(car)}</span>
      <PhotoCredit credit={car.photo_credits[photo]} className="relative z-10 mt-2 text-xs text-pale/50" />
    </li>
  );
}
