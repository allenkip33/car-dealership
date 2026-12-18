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
    <div className="min-h-full pb-24 pt-14">
      <div className="wrap">
        <h1 className="mb-10 text-[clamp(2.8rem,5.5vw,5rem)] text-ivory">Cars for sale</h1>
        <CarFilters search={search} />
        <p className="mb-10 mt-8 text-pale/70">{cars.length === 1 ? "1 car" : `${cars.length} cars`}</p>
        <CarGrid cars={cars} />
        <div className="panel mt-24 flex flex-wrap items-center justify-between gap-8 p-8 sm:p-12">
          <div>
            <h2 className="text-4xl text-ivory">{cars.length ? "Didn't find one you like?" : "No car matches that search"}</h2>
            <p className="mt-3 text-pale/85">Tell us what you want and our staff will look for it.</p>
          </div>
          <RequestCarButton />
        </div>
      </div>
    </div>
  );
}
