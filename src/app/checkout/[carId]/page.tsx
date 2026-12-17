import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PaymentForm } from "@/components/payment/PaymentForm";
import { getCar } from "@/lib/cars";
import { ORIGINAL, parseCustomization } from "@/lib/customization";
import { getSettings } from "@/lib/orders";
import { getProvider } from "@/lib/payments";
import { today } from "@/lib/plans";
import { carName } from "@/types/car";

export const metadata: Metadata = { title: "Checkout" };

interface Props {
  params: Promise<{ carId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CheckoutPage({ params, searchParams }: Props) {
  const [car, settings, query] = await Promise.all([params.then((p) => getCar(p.carId)), getSettings(), searchParams]);
  if (!car) notFound();
  if (car.status !== "available") redirect(`/cars/${car.id}`);
  return (
    <div className="on-pale py-12">
      <div className="wrap">
        <h1 className="mb-10 text-4xl">Buy the {carName(car)}</h1>
        <PaymentForm
          carId={car.id}
          carPrice={car.price}
          extras={parseCustomization(query) ?? ORIGINAL}
          settings={{ ...settings, bank_details: "" }}
          startDate={today()}
          onlinePayments={getProvider() !== null}
        />
      </div>
    </div>
  );
}
