"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { EffectFade, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { CarStage } from "@/components/car-display/CarStage";
import { type Car, carName } from "@/types/car";
import { ModelCredit, PhotoCredit, sized } from "./PhotoCredit";

/** The photos and the real 3D model, whichever the car has. */
export function CarGallery({ car }: { car: Car }) {
  const hasPhotos = car.photo_urls.length > 0;
  const [view, setView] = useState<"3d" | "photos">(hasPhotos || !car.model_url ? "photos" : "3d");
  const [shown, setShown] = useState(0);
  const tab = (id: typeof view, label: string) => (
    <button type="button" aria-pressed={view === id} onClick={() => setView(id)} className="min-h-11 rounded-full px-5 font-semibold transition-colors aria-pressed:bg-glow aria-pressed:text-night hover:text-ivory aria-pressed:hover:text-night">
      {label}
    </button>
  );
  if (!hasPhotos && !car.model_url) {
    return <p className="wrap py-16 text-pale/80">There are no photos of this car yet. Contact us to see it.</p>;
  }
  return (
    <section aria-label="Pictures of the car" className="relative">
      <div className="h-[min(76svh,48rem)] min-h-80">
        {view === "3d" && car.model_url ? (
          <CarStage modelUrl={car.model_url} listedColor={car.color_hex} />
        ) : (
          <Swiper modules={[Navigation, Pagination, Keyboard, EffectFade]} effect="fade" fadeEffect={{ crossFade: true }} speed={700} navigation pagination={{ clickable: true }} keyboard initialSlide={shown} onSlideChange={(s: SwiperType) => setShown(s.activeIndex)} className="h-full [--swiper-navigation-color:var(--color-ivory)] [--swiper-theme-color:var(--color-glow)] [--swiper-pagination-bullet-inactive-color:var(--color-pale)] [--swiper-pagination-bullet-inactive-opacity:0.45]">
            {car.photo_urls.map((url, i) => (
              <SwiperSlide key={url} className="bg-night">
                {/* The photo blurred behind itself fills the frame, so no photo sits in a black box. */}
                <img src={sized(url, 600)} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl" />
                <img src={sized(url, 2000)} alt={`${carName(car)}, photo ${i + 1}`} loading={i ? "lazy" : "eager"} className="relative size-full object-contain" />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4 text-sm">
        {view === "photos" ? (
          <PhotoCredit credit={car.photo_credits[car.photo_urls[shown]]} className="text-pale/70" />
        ) : car.model_credit ? (
          <ModelCredit credit={car.model_credit} className="text-pale/70" />
        ) : (
          <p className="text-pale/70">Drag to walk around the car.</p>
        )}
        {hasPhotos && car.model_url && <div className="panel flex gap-1 p-1">{tab("photos", "Photos")}{tab("3d", "Walk around in 3D")}</div>}
      </div>
    </section>
  );
}
