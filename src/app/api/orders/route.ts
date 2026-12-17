import { parseCustomization } from "@/lib/customization";
import { createOrder, OrderError } from "@/lib/orders";
import { allow } from "@/lib/rateLimit";
import { fieldErrors, orderInput } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = orderInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ fields: fieldErrors(parsed.error) }, { status: 400 });
  const extras = parseCustomization(parsed.data.extras);
  if (!extras) return Response.json({ error: "One of the chosen extras is no longer offered." }, { status: 400 });
  if (!allow("order", request.headers, 10, 60)) {
    return Response.json({ error: "You've started several orders already. Try again in an hour." }, { status: 429 });
  }
  try {
    return Response.json({ orderId: await createOrder({ ...parsed.data, extras }) }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
}
