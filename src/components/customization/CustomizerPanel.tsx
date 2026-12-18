"use client";

import { useState } from "react";
import { CarStage } from "@/components/car-display/CarStage";
import { sized } from "@/components/cars/PhotoCredit";
import { ButtonLink } from "@/components/ui/Button";
import { ORIGINAL, PAINTS } from "@/lib/customization";
import { type Car, carName } from "@/types/car";
import { ColorPicker } from "./ColorPicker";
import { InteriorPicker } from "./InteriorPicker";
import { PriceSummary } from "./PriceSummary";
import { WheelPicker } from "./WheelPicker";

export function CustomizerPanel({ car }: { car: Car }) {
  const [pick, setPick] = useState(ORIGINAL);
  const set = (key: keyof typeof pick) => (id: string) => setPick((p) => ({ ...p, [key]: id }));
  const paint = PAINTS.find((o) => o.id === pick.paint)?.hex;
  const photo = car.photo_urls[0];
  return (
    <div className="lg:grid lg:grid-cols-[1fr_27rem]">
      <div className="sticky top-18 z-10 h-[42svh] bg-night lg:h-[calc(100svh-4.5rem)]">
        {car.model_url ? (
          <CarStage modelUrl={car.model_url} listedColor={car.color_hex} paint={paint} />
        ) : photo ? (
          <img src={sized(photo, 1800)} alt={carName(car)} className="size-full object-cover" />
        ) : null}
        <p className="pointer-events-none absolute inset-x-5 bottom-3 text-sm text-pale/70">
          {car.model_url ? "The paint preview is a guide. Wheels and interior aren't shown." : "Your choices are listed with their prices."}
        </p>
      </div>
      <div className="grid content-start gap-9 border-l border-pale/10 bg-walnut/70 p-6 sm:p-9">
        <div>
          <p className="text-pale/70">Customize the</p>
          <h1 className="text-4xl text-ivory">{carName(car)}</h1>
        </div>
        <ColorPicker value={pick.paint} onChange={set("paint")} originalHex={car.color_hex} />
        <WheelPicker value={pick.wheels} onChange={set("wheels")} />
        <InteriorPicker value={pick.interior} onChange={set("interior")} />
        <PriceSummary carPrice={car.price} pick={pick} />
        <ButtonLink href={`/checkout/${car.id}?${new URLSearchParams({ ...pick })}`}>Buy with these choices</ButtonLink>
      </div>
    </div>
  );
}
