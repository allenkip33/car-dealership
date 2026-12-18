import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestCarButton } from "@/components/car-request/RequestCarButton";
import { CarGallery } from "@/components/cars/CarGallery";
import { CarSpecs } from "@/components/cars/CarSpecs";
import { ButtonLink } from "@/components/ui/Button";
import { getCar } from "@/lib/cars";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/orders";
import { makeQuote, today } from "@/lib/plans";
import { carName } from "@/types/car";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getCar((await params).id);
  return { title: car ? carName(car) : "Car not found" };
}

export default async function CarPage({ params }: Props) {
  const [car, settings] = await Promise.all([getCar((await params).id), getSettings()]);
  if (!car) notFound();
  const months = settings.month_options.at(-1)!;
  const monthly = makeQuote(car.price, "installments", settings, today(), months);
  return (
    <>
      <CarGallery car={car} />
      <div className="pb-24 pt-10">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_24rem]">
          <div>
            <p className="text-lg text-pale/70">{car.year}</p>
            <h1 className="text-[clamp(2.8rem,5.5vw,5rem)] text-ivory">{car.make} {car.model}</h1>
            {car.description && <p className="mb-12 mt-6 max-w-prose whitespace-pre-line text-lg text-pale/90">{car.description}</p>}
            <CarSpecs car={car} />
          </div>
          <aside className="panel h-fit p-7 lg:sticky lg:top-24">
            <p className="price font-display text-6xl text-glow">{formatMoney(car.price)}</p>
            {car.status === "available" ? (
              <>
                <p className="mt-3 text-pale/85">Or {formatMoney(monthly.charges[0].amount)} now and {formatMoney(monthly.charges[1]?.amount ?? 0)} a month for {months} months.</p>
                <div className="mt-6 grid gap-3">
                  <ButtonLink href={`/checkout/${car.id}`}>Buy this car</ButtonLink>
                  <ButtonLink look="quiet" href={`/cars/${car.id}/customize`}>Customize it</ButtonLink>
                </div>
              </>
            ) : (
              <>
                <p className="mb-6 mt-2">{car.status === "sold" ? "This car has been sold." : "Someone has put a deposit on this car. It may come back on sale."} We can look for one like it.</p>
                <RequestCarButton />
              </>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
