"use client";

import { useState } from "react";
import { CarStage } from "@/components/car-display/CarStage";
import { ButtonLink } from "@/components/ui/Button";
import { INTERIORS, ORIGINAL, PAINTS } from "@/lib/customization";
import { type Car, carName } from "@/types/car";
import { ColorPicker } from "./ColorPicker";
import { InteriorPicker } from "./InteriorPicker";
import { PriceSummary } from "./PriceSummary";
import { WheelPicker } from "./WheelPicker";

export function CustomizerPanel({ car }: { car: Car }) {
  const [pick, setPick] = useState(ORIGINAL);
  const set = (key: keyof typeof pick) => (id: string) => setPick((p) => ({ ...p, [key]: id }));
  const paint = PAINTS.find((o) => o.id === pick.paint)?.hex ?? car.color_hex;
  const interior = INTERIORS.find((o) => o.id === pick.interior)!.hex!;
  return (
    <div className="lg:grid lg:grid-cols-[1fr_26rem]">
      <div className="sticky top-0 z-10 h-[42svh] lg:h-svh">
        {/* A supplied 3D file can't be repainted, so this page always uses the drawn car. */}
        <CarStage mode="walkaround" body={car.body} paint={paint} wheels={pick.wheels} interior={interior} />
        <p className="pointer-events-none absolute inset-x-5 bottom-3 text-sm text-pale/80">Drag to walk around. This drawing is a guide to colours and finishes.</p>
      </div>
      <div className="on-pale grid content-start gap-8 p-6 sm:p-8">
        <h1 className="text-3xl">Customize the {carName(car)}</h1>
        <ColorPicker value={pick.paint} onChange={set("paint")} originalHex={car.color_hex} />
        <WheelPicker value={pick.wheels} onChange={set("wheels")} />
        <InteriorPicker value={pick.interior} onChange={set("interior")} />
        <PriceSummary carPrice={car.price} pick={pick} />
        <ButtonLink href={`/checkout/${car.id}?${new URLSearchParams({ ...pick })}`}>Buy with these choices</ButtonLink>
      </div>
    </div>
  );
}
