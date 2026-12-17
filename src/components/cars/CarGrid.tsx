import type { Car } from "@/types/car";
import { CarCard } from "./CarCard";

export function CarGrid({ cars }: { cars: Car[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {cars.map((car) => <CarCard key={car.id} car={car} />)}
    </ul>
  );
}
