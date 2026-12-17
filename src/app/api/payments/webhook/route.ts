import { confirmPayment, failPayment } from "@/lib/orders";
import { getProvider, type ProviderEvent } from "@/lib/payments";

/** The payment provider calls this. Only a signed message from it can mark money as received. */
export async function POST(request: Request) {
  const provider = getProvider();
  if (!provider) return new Response("No provider", { status: 404 });
  let event: ProviderEvent;
  try {
    event = provider.readWebhook(await request.text(), request.headers);
  } catch (error) {
    console.error("Rejected webhook", error);
    return new Response("Rejected", { status: 400 });
  }
  // An error here returns a 500, which makes the provider send the message again.
  if (event.type === "paid") await confirmPayment(event.paymentId, event.amount, event.ref);
  if (event.type === "failed") await failPayment(event.paymentId);
  return new Response("ok");
}
