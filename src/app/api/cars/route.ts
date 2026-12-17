import { findCars, readSearch } from "@/lib/cars";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return Response.json(await findCars(readSearch(params)));
}
