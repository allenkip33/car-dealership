export const BODY_TYPES = ["sedan", "suv", "hatchback", "coupe", "pickup"] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export const BODY_LABELS: Record<BodyType, string> = {
  sedan: "Sedan",
  suv: "SUV",
  hatchback: "Hatchback",
  coupe: "Coupe",
  pickup: "Pickup",
};

export interface PhotoCredit {
  name: string;
  profile: string;
  site: string;
}

export interface ModelCredit {
  title: string;
  author: string;
  author_url: string;
  source_url: string;
  license: string;
  license_url: string;
}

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
  /** Photographer credits for example photos from Unsplash, keyed by photo address. */
  photo_credits: Record<string, PhotoCredit>;
  model_url: string | null;
  /** Credit the model's licence requires, when it came from Sketchfab or similar. */
  model_credit: ModelCredit | null;
  status: CarStatus;
}

export const carName = (car: Pick<Car, "year" | "make" | "model">) =>
  `${car.year} ${car.make} ${car.model}`;
