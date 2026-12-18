"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, requireStaff, startSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { cancelOrder, extendHold, OrderError, recordOfflinePayment } from "@/lib/orders";
import { allow } from "@/lib/rateLimit";
import { passwordMatches } from "@/lib/session";
import { carInput, fieldErrors, settingsInput } from "@/lib/validation";

export interface FormState {
  error?: string;
  done?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
}

const strings = (form: FormData) =>
  Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!allow("sign-in", await headers(), 8, 15)) return { error: "Too many tries. Wait 15 minutes and try again." };
  if (!passwordMatches(String(form.get("password") ?? ""))) return { error: "That password is wrong." };
  await startSession();
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

export async function saveCar(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const values = strings(form);
  const parsed = carInput.safeParse({ ...values, visible: values.visible });
  if (!parsed.success) return { error: "Some details need fixing.", fields: fieldErrors(parsed.error), values };
  const c = parsed.data;
  const row = [c.make, c.model, c.year, c.body, c.price, c.mileage_km, c.fuel, c.transmission, c.color_name, c.color_hex, c.description, c.photo_urls, c.model_url, c.visible ? "available" : "hidden"];
  if (id === null) {
    await query(
      `insert into cars (make, model, year, body, price, mileage_km, fuel, transmission, color_name, color_hex, description, photo_urls, model_url, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`, row);
  } else {
    // Reserved and sold follow the payments, so the form can't overwrite them.
    await query(
      `update cars set make=$1, model=$2, year=$3, body=$4, price=$5, mileage_km=$6, fuel=$7, transmission=$8, color_name=$9,
         color_hex=$10, description=$11, photo_urls=$12, model_url=$13,
         model_credit = case when model_url is distinct from $13 then null else model_credit end,
         status = case when status in ('available','hidden') then $14 else status end
       where id = $15`, [...row, id]);
  }
  revalidatePath("/", "layout");
  redirect("/admin/cars");
}

export async function setRequestStatus(form: FormData) {
  await requireStaff();
  const status = String(form.get("status"));
  if (!["new", "contacted", "closed"].includes(status)) return;
  await query("update car_requests set status = $2 where id = $1", [Number(form.get("id")), status]);
  revalidatePath("/admin", "layout");
}

async function orderChange(work: () => Promise<unknown>, done: string): Promise<FormState> {
  await requireStaff();
  try {
    await work();
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { done };
}

export async function recordPayment(orderId: string, _: FormState, form: FormData) {
  const method = form.get("method") === "cash" ? "cash" : "bank transfer";
  const note = String(form.get("note") ?? "").trim().slice(0, 200);
  return orderChange(() => recordOfflinePayment(orderId, method, note), "Payment recorded");
}

export async function releaseOrder(orderId: string) {
  return orderChange(() => cancelOrder(orderId), "Order cancelled");
}

export async function holdLonger(orderId: string) {
  return orderChange(() => extendHold(orderId), "Hold extended");
}

export async function markRefunded(form: FormData) {
  await requireStaff();
  await query("update payments set status = 'refunded' where id = $1 and status = 'needs_refund'", [String(form.get("id"))]);
  revalidatePath("/admin", "layout");
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const values = strings(form);
  const parsed = settingsInput.safeParse(values);
  if (!parsed.success) return { error: "Some settings need fixing.", fields: fieldErrors(parsed.error), values };
  const s = parsed.data;
  await query(
    `update settings set deposit_percent=$1, down_payment_percent=$2, annual_interest_percent=$3, hold_days=$4, month_options=$5, bank_details=$6 where id = 1`,
    [s.deposit_percent, s.down_payment_percent, s.annual_interest_percent, s.hold_days, s.month_options, s.bank_details],
  );
  revalidatePath("/", "layout");
  return { done: "Settings saved", values };
}
