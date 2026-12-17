import { CarStage } from "@/components/car-display/CarStage";
import { RequestCarButton } from "@/components/car-request/RequestCarButton";
import { CarGrid } from "@/components/cars/CarGrid";
import { ButtonLink } from "@/components/ui/Button";
import { findCars } from "@/lib/cars";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/orders";
import { makeQuote, today } from "@/lib/plans";
import { carName } from "@/types/car";
import { PLAN_LABELS, PLANS } from "@/types/payment";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [cars, settings] = await Promise.all([findCars({ sort: "newest" }, 6), getSettings()]);
  const example = cars[0];
  const months = settings.month_options.at(-1)!;
  const quotes = example && PLANS.map((p) => makeQuote(example.price, p, settings, today(), p === "installments" ? months : null));
  const then = quotes && {
    full: "Nothing more to pay.",
    deposit: `Then ${formatMoney(quotes[1].charges.at(-1)!.amount)} within ${settings.hold_days} days. We hold the car for you.`,
    installments: `Then ${formatMoney(quotes[2].charges[1]?.amount ?? 0)} a month for ${months} months, ${formatMoney(quotes[2].total)} in total.`,
  };
  return (
    <>
      <section className="relative h-[calc(100svh-4.5rem)] max-h-[60rem] min-h-[34rem] overflow-hidden">
        <div className="absolute inset-0">
          <CarStage mode="hero" body="coupe" paint="#b98a3c" wheels="gold" interior="#a9713f" />
        </div>
        <div className="wrap relative flex h-full flex-col justify-start pt-10 lg:justify-center lg:pt-0">
          <h1 className="max-w-[11ch] text-[clamp(2.4rem,4.5vw,4.5rem)]">Walk around the car before you visit</h1>
          <p className="mt-5 max-w-sm text-lg">See every car in 3D, then pay in full, with a deposit or monthly.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/cars">See all cars</ButtonLink>
          </div>
        </div>
      </section>

      <section className="on-pale py-20">
        <div className="wrap">
          <h2 className="mb-12 text-4xl">On the floor now</h2>
          {cars.length ? <CarGrid cars={cars} /> : <p className="text-lg">Every car has been sold. Tell us what you want and we'll look for it.</p>}
          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-lg bg-ivory p-6 sm:p-8">
            <div>
              <h2 className="text-2xl">Didn't find one you like?</h2>
              <p className="mt-2 max-w-xl">Tell us the car, the year and your highest price. Our staff will look for it and contact you.</p>
            </div>
            <RequestCarButton />
          </div>
        </div>
      </section>

      {quotes && then && (
        <section className="bg-walnut py-20">
          <div className="wrap">
            <h2 className="text-4xl">Three ways to pay</h2>
            <p className="mt-4">What you'd pay for the {carName(example)} at {formatMoney(example.price)}.</p>
            <dl className="mt-10 grid gap-10 md:grid-cols-3">
              {quotes.map((q) => (
                <div key={q.plan}>
                  <dt className="text-xl font-bold">{PLAN_LABELS[q.plan]}</dt>
                  <dd>
                    <p className="price mt-2 text-4xl">{formatMoney(q.charges[0].amount)}</p>
                    <p>now</p>
                    <p className="mt-3 max-w-xs">{then[q.plan]}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
    </>
  );
}
