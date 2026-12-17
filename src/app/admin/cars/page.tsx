import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { type Car, carName, type CarStatus } from "@/types/car";

const STATUS: Record<CarStatus, string> = { available: "On sale", reserved: "Reserved", sold: "Sold", hidden: "Hidden" };

export default async function AdminCars() {
  await requireStaff();
  const cars = await query<Car>("select * from cars order by array_position(array['available','reserved','hidden','sold'], status), id desc");
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><h1 className="text-4xl">Cars</h1><ButtonLink href="/admin/cars/new">Add a car</ButtonLink></div>
      {cars.length === 0 && <p>No cars yet. Add the first one to put it on the site.</p>}
      <ul>
        {cars.map((car) => (
          <li key={car.id} className="flex flex-wrap items-baseline gap-x-6 border-b border-bark/30 py-3">
            <Link href={`/admin/cars/${car.id}`} className="min-w-56 flex-1 text-lg font-semibold underline">{carName(car)}</Link>
            <span className="w-24">{STATUS[car.status]}</span><span className="price w-28 text-right">{formatMoney(car.price)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
