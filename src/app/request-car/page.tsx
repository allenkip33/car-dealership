import type { Metadata } from "next";
import { RequestCarForm } from "@/components/car-request/RequestCarForm";
import { CURRENCY } from "@/lib/money";

export const metadata: Metadata = { title: "Ask for a car" };

export default function RequestCarPage() {
  return (
    <div className="on-pale min-h-full py-12">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_38rem]">
        <div>
          <h1 className="text-4xl">Ask for a car</h1>
          <p className="mt-4 max-w-md text-lg">Tell us what you want and the most you'd pay. Our staff will look for it and contact you. Asking costs nothing.</p>
        </div>
        <div className="rounded-lg bg-ivory p-6 sm:p-8"><RequestCarForm currency={CURRENCY} /></div>
      </div>
    </div>
  );
}
