import type { PoolClient } from "pg";
import type { Car } from "../types/car.ts";
import type { Customization } from "../types/customization.ts";
import type { Order, PaymentSettings, PaymentStatus, Plan, SavedCharge } from "../types/payment.ts";
import { extrasPrice } from "./customization.ts";
import { query, transaction } from "./db.ts";
import { addDays, daysBetween, dueDate, makeQuote, today } from "./plans.ts";

/** A problem the person can act on. Its message is shown to them as is. */
export class OrderError extends Error {}

export async function getSettings(): Promise<PaymentSettings> {
  const [row] = await query<PaymentSettings>("select * from settings where id = 1");
  if (!row) throw new Error("Payment settings are missing. Run npm run db:setup.");
  return row;
}

export interface NewOrder {
  carId: number;
  plan: Plan;
  months: number | null;
  name: string;
  email: string;
  phone: string;
  extras: Customization;
  /** The total the customer was looking at when they agreed. */
  expectedTotal: number;
}

export async function createOrder(input: NewOrder): Promise<string> {
  const settings = await getSettings();
  return transaction(async (db) => {
    const car = (await db.query<Car>("select * from cars where id = $1 for share", [input.carId])).rows[0];
    if (!car || car.status !== "available") {
      throw new OrderError("This car is no longer available. Choose another car, or ask us to find one like it.");
    }
    const quote = makeQuote(car.price + extrasPrice(input.extras), input.plan, settings, today(), input.months);
    if (quote.total !== input.expectedTotal) {
      throw new OrderError("The price has changed since you opened this page. Reload it to see the new total.");
    }
    const { rows } = await db.query<{ id: string }>(
      `insert into orders (car_id, plan, months, customer_name, customer_email, customer_phone, extras, price, interest, total)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
      [car.id, quote.plan, quote.months, input.name, input.email, input.phone, input.extras, quote.price, quote.interest, quote.total],
    );
    for (const c of quote.charges) {
      await db.query("insert into charges (order_id, seq, kind, amount, due_date) values ($1,$2,$3,$4,$5)", [
        rows[0].id, c.seq, c.kind, c.amount, c.due_date,
      ]);
    }
    return rows[0].id;
  });
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function getOrder(id: string): Promise<{ order: Order; car: Car; charges: SavedCharge[] } | null> {
  if (!UUID.test(id)) return null;
  const [order] = await query<Order>("select * from orders where id = $1", [id]);
  if (!order) return null;
  const [car] = await query<Car>("select * from cars where id = $1", [order.car_id]);
  const charges = await query<SavedCharge>("select * from charges where order_id = $1 order by seq", [id]);
  return { order, car, charges };
}

/** Finds the next unpaid charge and opens a payment for it. */
async function openPayment(db: PoolClient, orderId: string, method: string, note = "") {
  if (!UUID.test(orderId)) throw new OrderError("This order doesn't exist.");
  const order = (await db.query<Order>("select * from orders where id = $1 for update", [orderId])).rows[0];
  if (!order) throw new OrderError("This order doesn't exist.");
  if (order.status === "cancelled") throw new OrderError("This order was cancelled, so it can't be paid.");
  if (order.status === "pending") {
    const car = (await db.query<Car>("select * from cars where id = $1", [order.car_id])).rows[0];
    if (car.status !== "available") throw new OrderError("This car has just been taken by someone else. You have not been charged.");
  }
  const charge = (
    await db.query<SavedCharge>("select * from charges where order_id = $1 and status = 'due' order by seq limit 1", [orderId])
  ).rows[0];
  if (!charge) throw new OrderError("Everything on this order is already paid.");
  const { rows } = await db.query<{ id: string }>(
    "insert into payments (order_id, charge_id, method, amount, note) values ($1,$2,$3,$4,$5) returning id",
    [orderId, charge.id, method, charge.amount, note],
  );
  return { paymentId: rows[0].id, order, charge };
}

export const startPayment = (orderId: string, method: string) =>
  transaction((db) => openPayment(db, orderId, method));

/**
 * The only place a payment becomes real. It is safe to call twice for the same payment.
 * Money that can't be used (car gone, charge already paid, wrong amount) is kept on
 * record as needs_refund so staff see it.
 */
async function settle(db: PoolClient, paymentId: string, amount: number, providerRef: string | null): Promise<PaymentStatus> {
  // Always lock the order before the payment, in every path, so two calls can't block each other.
  const found = (await db.query<{ order_id: string }>("select order_id from payments where id = $1", [paymentId])).rows[0];
  if (!found) throw new Error(`Unknown payment ${paymentId}`);
  const order = (await db.query<Order>("select * from orders where id = $1 for update", [found.order_id])).rows[0];
  const payment = (
    await db.query<{ id: string; charge_id: number; amount: number; status: PaymentStatus }>(
      "select * from payments where id = $1 for update", [paymentId],
    )
  ).rows[0];
  if (payment.status !== "pending" && payment.status !== "failed") return payment.status;

  const charge = (await db.query<SavedCharge>("select * from charges where id = $1", [payment.charge_id])).rows[0];
  const car = (await db.query<Car>("select * from cars where id = $1 for update", [order.car_id])).rows[0];

  const refund = async (why: string): Promise<PaymentStatus> => {
    await db.query(
      "update payments set status = 'needs_refund', amount = $2, provider_ref = coalesce($3, provider_ref), note = $4 where id = $1",
      [paymentId, amount, providerRef, why],
    );
    return "needs_refund";
  };
  if (amount !== payment.amount) return refund("The amount received doesn't match the amount due.");
  if (charge.status !== "due") return refund("This charge was already paid or cancelled.");
  if (order.status === "cancelled") return refund("The order was cancelled.");
  if (order.status === "pending" && car.status !== "available") {
    await cancelRows(db, order.id);
    return refund("Someone else paid for the car first.");
  }

  await db.query("update payments set status = 'succeeded', provider_ref = coalesce($2, provider_ref) where id = $1", [paymentId, providerRef]);
  await db.query("update charges set status = 'paid', paid_at = now() where id = $1", [charge.id]);

  const left = (await db.query<SavedCharge>("select * from charges where order_id = $1 and status = 'due' order by seq", [order.id])).rows;
  let holdUntil = order.hold_until;
  if (order.status === "pending" && left.length > 0) {
    // The plan starts on the day the first payment arrives, with the hold the customer agreed to.
    const holdDays = daysBetween(charge.due_date, left[0].due_date);
    for (const c of left) {
      await db.query("update charges set due_date = $2 where id = $1", [c.id, dueDate(c.kind, c.seq, today(), holdDays)]);
    }
    if (order.plan === "deposit") holdUntil = addDays(today(), holdDays);
  }
  if (left.length === 0) holdUntil = null;
  await db.query("update orders set status = $2, hold_until = $3 where id = $1", [order.id, left.length ? "active" : "paid", holdUntil]);
  await db.query("update cars set status = $2 where id = $1", [car.id, order.plan === "deposit" && left.length ? "reserved" : "sold"]);
  return "succeeded";
}

export const confirmPayment = (paymentId: string, amount: number, providerRef: string | null) =>
  transaction((db) => settle(db, paymentId, amount, providerRef));

export const failPayment = (paymentId: string) =>
  query("update payments set status = 'failed' where id = $1 and status = 'pending'", [paymentId]);

/** Staff received the next charge by bank transfer or in cash. */
export const recordOfflinePayment = (orderId: string, method: "bank transfer" | "cash", note: string) =>
  transaction(async (db) => {
    const { paymentId, charge } = await openPayment(db, orderId, method, note);
    if ((await settle(db, paymentId, charge.amount, null)) !== "succeeded") {
      throw new OrderError("This payment can't be recorded because the car or order has changed. Nothing was saved.");
    }
  });

async function cancelRows(db: PoolClient, orderId: string) {
  await db.query("update orders set status = 'cancelled', hold_until = null where id = $1", [orderId]);
  await db.query("update charges set status = 'cancelled' where order_id = $1 and status = 'due'", [orderId]);
}

/** Cancels the order and puts the car back on sale if this order was holding it. */
export const cancelOrder = (orderId: string) =>
  transaction(async (db) => {
    const order = (await db.query<Order>("select * from orders where id = $1 for update", [orderId])).rows[0];
    if (!order || order.status === "cancelled") return;
    if (order.status === "paid") throw new OrderError("This order is fully paid, so it can't be cancelled here.");
    await cancelRows(db, orderId);
    if (order.status === "active") await db.query("update cars set status = 'available' where id = $1", [order.car_id]);
  });

export const extendHold = (orderId: string) =>
  transaction(async (db) => {
    const { hold_days } = (await db.query<PaymentSettings>("select * from settings where id = 1")).rows[0];
    const until = addDays(today(), hold_days);
    const { rowCount } = await db.query(
      "update orders set hold_until = $2 where id = $1 and status = 'active' and plan = 'deposit'", [orderId, until],
    );
    if (!rowCount) throw new OrderError("Only a car held by a deposit can be held for longer.");
    await db.query("update charges set due_date = $2 where order_id = $1 and status = 'due'", [orderId, until]);
  });
