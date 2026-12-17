import type { Metadata } from "next";
import { RequestCarButton } from "@/components/car-request/RequestCarButton";
import { CarFilters } from "@/components/cars/CarFilters";
import { CarGrid } from "@/components/cars/CarGrid";
import { findCars, readSearch } from "@/lib/cars";

export const metadata: Metadata = { title: "Cars" };

export default async function CarsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = readSearch(await searchParams);
  const cars = await findCars(search);
  return (
    <div className="on-pale min-h-full py-12">
      <div className="wrap">
        <h1 className="mb-8 text-4xl">Cars for sale</h1>
        <CarFilters search={search} />
        <p className="mb-8 mt-6">{cars.length === 1 ? "1 car" : `${cars.length} cars`}</p>
        <CarGrid cars={cars} />
        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-lg bg-ivory p-6 sm:p-8">
          <div>
            <h2 className="text-2xl">{cars.length ? "Didn't find one you like?" : "No car matches that search"}</h2>
            <p className="mt-2">Tell us what you want and our staff will look for it.</p>
          </div>
          <RequestCarButton />
        </div>
      </div>
    </div>
  );
}
