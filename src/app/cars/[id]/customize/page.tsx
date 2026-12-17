import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CustomizerPanel } from "@/components/customization/CustomizerPanel";
import { getCar } from "@/lib/cars";

export const metadata: Metadata = { title: "Customize" };

export default async function CustomizePage({ params }: { params: Promise<{ id: string }> }) {
  const car = await getCar((await params).id);
  if (!car) notFound();
  if (car.status !== "available") redirect(`/cars/${car.id}`);
  return <CustomizerPanel car={car} />;
}
