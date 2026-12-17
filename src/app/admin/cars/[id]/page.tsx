import { notFound } from "next/navigation";
import { CarForm } from "@/components/admin/CarForm";
import { requireStaff } from "@/lib/auth";
import { query } from "@/lib/db";
import { type Car, carName } from "@/types/car";

export default async function EditCar({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const [car] = await query<Car>("select * from cars where id::text = $1", [(await params).id]);
  if (!car) notFound();
  return <><h1 className="mb-8 text-4xl">{carName(car)}</h1><CarForm car={car} /></>;
}
