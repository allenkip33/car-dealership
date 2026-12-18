import Link from "next/link";
import { RequestCarButton } from "@/components/car-request/RequestCarButton";
import { CarGrid } from "@/components/cars/CarGrid";
import { PhotoCredit, sized } from "@/components/cars/PhotoCredit";
import { ButtonLink } from "@/components/ui/Button";
import { findCars, getHeroPhoto } from "@/lib/cars";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/orders";
import { makeQuote, today } from "@/lib/plans";
import { carName } from "@/types/car";
import { PLAN_LABELS, PLANS } from "@/types/payment";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [cars, settings, hero] = await Promise.all([findCars({ sort: "newest" }, 6), getSettings(), getHeroPhoto()]);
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
      <section className="relative -mt-18 h-svh max-h-[64rem] min-h-[36rem] overflow-hidden">
        {hero && <img src={sized(hero.url, 2400)} alt="" className="enter-photo absolute inset-0 size-full object-cover object-[62%_center]" />}
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/5 to-night/35" />
        <div className="absolute inset-0 bg-linear-to-r from-night/75 via-transparent to-transparent max-sm:via-night/20" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[12vh]">
          <h1 className="enter max-w-[12ch] text-[clamp(3rem,6.2vw,6.4rem)] text-ivory">Walk around the car before you visit</h1>
          <p className="enter mt-6 max-w-md text-lg text-pale/90 [--delay:180ms]">Every car in 3D, from every side. Then pay in full, with a deposit, or monthly.</p>
          <div className="enter mt-9 flex flex-wrap gap-3 [--delay:320ms]">
            <ButtonLink href="/cars">See the cars</ButtonLink>
            <ButtonLink href="/request-car" look="quiet">Ask for a car</ButtonLink>
          </div>
        </div>
        {hero?.credit && <PhotoCredit credit={hero.credit} example={false} className="absolute bottom-4 right-5 text-xs text-pale/55" />}
      </section>

      <section className="py-24">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-[clamp(2.4rem,4.5vw,4rem)] text-ivory">On the floor now</h2>
            <Link href="/cars" className="pb-2 text-glow underline-offset-8 hover:underline">All cars for sale</Link>
          </div>
          {cars.length ? <CarGrid cars={cars} /> : <p className="text-lg">Every car has been sold. Tell us what you want and we'll look for it.</p>}
          <div className="panel mt-24 flex flex-wrap items-center justify-between gap-8 p-8 sm:p-12">
            <div>
              <h2 className="text-4xl text-ivory">Didn't find one you like?</h2>
              <p className="mt-3 max-w-xl text-pale/85">Tell us the car, the year and your highest price. Our staff will look for it and contact you.</p>
            </div>
            <RequestCarButton />
          </div>
        </div>
      </section>

      {quotes && then && (
        <section className="pb-28 pt-8">
          <div className="wrap">
            <div className="hairline mb-20" />
            <h2 className="text-[clamp(2.4rem,4.5vw,4rem)] text-ivory">Three ways to pay</h2>
            <p className="mt-4 text-pale/80">What you'd pay for the {carName(example)} at {formatMoney(example.price)}.</p>
            <dl className="mt-14 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-pale/15">
              {quotes.map((q) => (
                <div key={q.plan} className="md:px-10 md:first:pl-0">
                  <dt className="text-lg font-semibold text-pale">{PLAN_LABELS[q.plan]}</dt>
                  <dd>
                    <p className="price mt-3 font-display text-6xl text-glow">{formatMoney(q.charges[0].amount)}</p>
                    <p className="text-pale/70">now</p>
                    <p className="mt-4 max-w-xs text-pale/85">{then[q.plan]}</p>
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
