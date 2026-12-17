import { failPayment, getOrder, OrderError, startPayment } from "@/lib/orders";
import { getProvider } from "@/lib/payments";
import { allow } from "@/lib/rateLimit";
import { carName } from "@/types/car";

/** Opens the provider's payment page for the next unpaid charge on an order. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.orderId !== "string") return Response.json({ error: "This order doesn't exist." }, { status: 400 });
  if (!allow("payment", request.headers, 30, 60)) {
    return Response.json({ error: "Too many payment attempts. Try again in an hour." }, { status: 429 });
  }
  const provider = getProvider();
  if (!provider) return Response.json({ error: "Online payment isn't set up. Pay through our staff instead." }, { status: 409 });

  let opened;
  try {
    opened = await startPayment(body.orderId, provider.name);
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
  const { paymentId, order, charge } = opened;
  const { car } = (await getOrder(order.id))!;
  const site = process.env.SITE_URL || new URL(request.url).origin;
  try {
    const url = await provider.createCheckout({
      paymentId,
      amount: charge.amount,
      description: carName(car),
      email: order.customer_email,
      successUrl: `${site}/checkout/success?order=${order.id}&payment=${paymentId}`,
      cancelUrl: `${site}/checkout/cancelled?order=${order.id}`,
    });
    return Response.json({ url });
  } catch (error) {
    console.error("Could not open the payment page", error);
    await failPayment(paymentId);
    return Response.json({ error: "The payment page couldn't be opened. You have not been charged. Try again in a minute." }, { status: 502 });
  }
}
