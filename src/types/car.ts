export const BODY_TYPES = ["sedan", "suv", "hatchback", "coupe", "pickup"] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export const BODY_LABELS: Record<BodyType, string> = {
  sedan: "Sedan",
  suv: "SUV",
  hatchback: "Hatchback",
  coupe: "Coupe",
  pickup: "Pickup",
};

export type CarStatus = "available" | "reserved" | "sold" | "hidden";

export interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  body: BodyType;
  /** In the currency's smallest unit, such as cents. */
  price: number;
  mileage_km: number;
  fuel: string;
  transmission: string;
  color_name: string;
  color_hex: string;
  description: string;
  photo_urls: string[];
  model_url: string | null;
  status: CarStatus;
}

export const carName = (car: Pick<Car, "year" | "make" | "model">) =>
  `${car.year} ${car.make} ${car.model}`;
