import { z } from "zod";
import { BODY_TYPES } from "../types/car.ts";
import { PLANS } from "../types/payment.ts";
import { toMinor } from "./money.ts";

const text = (label: string, max: number) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `Use at most ${max} characters for ${label}.`);
const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);
const nextYear = new Date().getFullYear() + 1;
const year = z.coerce.number().int().min(1950, "Enter a year from 1950 onwards.").max(nextYear, `Enter a year up to ${nextYear}.`);
const price = z.coerce.number({ error: "Enter a price in numbers." }).min(1, "Enter a price above zero.").max(1e10, "That price is too high.").transform(toMinor);

const contact = {
  name: text("your name", 120),
  email: z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com.")),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{5,24}$/, "Enter a phone number, such as +1 555 010 0000."),
};

export const orderInput = z.object({
  carId: z.number().int().positive(),
  plan: z.enum(PLANS),
  months: z.number().int().nullable(),
  expectedTotal: z.number().int(),
  extras: z.object({ paint: z.string(), wheels: z.string(), interior: z.string() }),
  ...contact,
});

export const carRequestInput = z.object({
  ...contact,
  wanted: text("the car you want", 200),
  body: z.preprocess(emptyToNull, z.enum(BODY_TYPES).nullable()),
  max_price: z.preprocess(emptyToNull, price.nullable()),
  min_year: z.preprocess(emptyToNull, year.nullable()),
  notes: z.string().trim().max(2000, "Use at most 2,000 characters for the notes."),
});

const link = z.string().trim().max(500).regex(/^(https:\/\/|\/(?!\/))\S+$/, "Links must start with https:// or /.");

export const carInput = z.object({
  make: text("the make", 60),
  model: text("the model", 60),
  year,
  body: z.enum(BODY_TYPES),
  price,
  mileage_km: z.coerce.number().int("Enter whole kilometres.").min(0).max(3_000_000),
  fuel: text("the fuel", 40),
  transmission: text("the gearbox", 40),
  color_name: text("the colour", 40),
  color_hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a colour."),
  description: z.string().trim().max(3000),
  photo_urls: z.string().transform((s) => s.split(/\s+/).filter(Boolean)).pipe(z.array(link).max(20, "Add at most 20 photos.")),
  model_url: z.preprocess(emptyToNull, link.regex(/\.glb$/i, "The 3D file must end in .glb.").nullable()),
  visible: z.preprocess((v) => v === "on", z.boolean()),
});

const percent = (min: number, max: number) => z.coerce.number().min(min, `Use at least ${min}%.`).max(max, `Use at most ${max}%.`);

export const settingsInput = z.object({
  deposit_percent: percent(1, 90),
  down_payment_percent: percent(1, 90),
  annual_interest_percent: percent(0, 100),
  hold_days: z.coerce.number().int().min(1, "Hold for at least 1 day.").max(90, "Hold for at most 90 days."),
  month_options: z
    .string()
    .transform((s) => [...new Set(s.split(/[\s,]+/).filter(Boolean).map(Number))].sort((a, b) => a - b))
    .pipe(z.array(z.number("List months as numbers, such as 12, 24, 36.").int().min(2).max(120)).min(1, "List at least one number of months.").max(8)),
  bank_details: z.string().trim().max(1000),
});

/** The first message for each field, ready to show beside it. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
