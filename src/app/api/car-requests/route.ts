import { query } from "@/lib/db";
import { allow } from "@/lib/rateLimit";
import { carRequestInput, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = carRequestInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ fields: fieldErrors(parsed.error) }, { status: 400 });
  if (!allow("car-request", request.headers, 5, 60)) {
    return Response.json({ error: "You've sent several requests already. Try again in an hour." }, { status: 429 });
  }
  const r = parsed.data;
  await query(
    "insert into car_requests (name, email, phone, wanted, body, max_price, min_year, notes) values ($1,$2,$3,$4,$5,$6,$7,$8)",
    [r.name, r.email, r.phone, r.wanted, r.body, r.max_price, r.min_year, r.notes],
  );
  return Response.json({ ok: true }, { status: 201 });
}
