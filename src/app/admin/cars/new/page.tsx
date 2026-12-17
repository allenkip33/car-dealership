import { CarForm } from "@/components/admin/CarForm";
import { requireStaff } from "@/lib/auth";

export default async function NewCar() {
  await requireStaff();
  return <><h1 className="mb-8 text-4xl">Add a car</h1><CarForm /></>;
}
