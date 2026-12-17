import { CarSilhouette } from "@/components/cars/CarSilhouette";
import type { BodyType } from "@/types/car";

/** Stands in while the 3D car loads, and stays if the device can't show 3D. */
export function CarLoader({ body, color, failed }: { body: BodyType; color: string; failed?: boolean }) {
  return (
    <div className="grid size-full place-items-center bg-night">
      <div className="w-4/5 max-w-2xl text-center">
        <CarSilhouette body={body} color={color} className={failed ? "w-full" : "loading-car w-full"} />
        {failed && <p className="mt-4 text-pale/80">This device can't show the 3D view, so here is the body shape.</p>}
      </div>
    </div>
  );
}
