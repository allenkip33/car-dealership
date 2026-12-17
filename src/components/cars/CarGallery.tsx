"use client";

import { useState } from "react";
import { Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { CarStage } from "@/components/car-display/CarStage";
import { INTERIORS } from "@/lib/customization";
import { type Car, carName } from "@/types/car";

/** The 3D walkaround, and the photos when there are any. */
export function CarGallery({ car }: { car: Car }) {
  const [view, setView] = useState<"3d" | "photos">("3d");
  const tab = (id: typeof view, label: string) => (
    <button type="button" aria-pressed={view === id} onClick={() => setView(id)} className="min-h-11 border-b-3 border-transparent px-1 font-semibold aria-pressed:border-glow aria-pressed:text-glow">
      {label}
    </button>
  );
  return (
    <section aria-label="Pictures of the car">
      <div className="h-[min(68svh,42rem)] min-h-80 bg-night">
        {view === "3d" ? (
          <CarStage mode="walkaround" body={car.body} paint={car.color_hex} wheels="original" interior={INTERIORS[0].hex!} modelUrl={car.model_url} />
        ) : (
          <Swiper modules={[Navigation, Pagination, Keyboard]} navigation pagination={{ clickable: true }} keyboard className="h-full [--swiper-theme-color:var(--color-glow)]">
            {car.photo_urls.map((url, i) => (
              <SwiperSlide key={url}><img src={url} alt={`${carName(car)}, photo ${i + 1}`} className="size-full object-contain" /></SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
        <p className="text-pale/80">
          {view === "photos" ? "Photos of this car." : car.model_url ? "Drag to walk around the car." : "Drag to walk around. This drawing shows the body shape and colour, not this exact car."}
        </p>
        {car.photo_urls.length > 0 && <div className="flex gap-6">{tab("3d", "3D view")}{tab("photos", "Photos")}</div>}
      </div>
    </section>
  );
}
