// Runs against a real, throwaway database: TEST_DATABASE_URL=postgres:///car_dealer_test npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { ORIGINAL } from "../src/lib/customization.ts";
import { pool, query } from "../src/lib/db.ts";
import {
  cancelOrder, confirmPayment, createOrder, extendHold, getOrder, OrderError, recordOfflinePayment, startPayment,
} from "../src/lib/orders.ts";
import { addDays, today } from "../src/lib/plans.ts";
import type { Plan } from "../src/types/payment.ts";

const url = process.env.TEST_DATABASE_URL;
const opts = { skip: url ? false : "set TEST_DATABASE_URL to run" };
let carId: number;

before(async () => {
  if (!url) return;
  if (!/test/.test(url)) throw new Error("The test database name must contain 'test': these tests wipe it.");
  process.env.DATABASE_URL = url;
  await pool().query(readFileSync("database/schema.sql", "utf8"));
});
beforeEach(async () => {
  if (!url) return;
  await pool().query("truncate payments, charges, orders, cars, car_requests restart identity cascade");
  const [car] = await query<{ id: number }>(
    `insert into cars (make, model, year, body, price, mileage_km, fuel, transmission, color_name, color_hex)
     values ('Test','Car',2024,'sedan',1000000,10,'Petrol','Manual','Gold','#d8bd7a') returning id`,
  );
  carId = car.id;
});
after(async () => { if (url) await pool().end(); });

const order = (plan: Plan = "full", months: number | null = null, expectedTotal = 1_000_000) =>
  createOrder({ carId, plan, months, name: "A", email: "a@example.com", phone: "1", extras: ORIGINAL, expectedTotal });
const carStatus = async () => (await query<{ status: string }>("select status from cars where id = $1", [carId]))[0].status;
const pay = async (id: string, ref: string) => {
  const { paymentId, charge } = await startPayment(id, "test");
  return confirmPayment(paymentId, charge.amount, ref);
};

test("full payment sells the car, and a repeated confirmation changes nothing", opts, async () => {
  const id = await order();
  assert.equal(await carStatus(), "available");
  const { paymentId, charge } = await startPayment(id, "test");
  assert.equal(await confirmPayment(paymentId, charge.amount, "r1"), "succeeded");
  assert.equal(await confirmPayment(paymentId, charge.amount, "r1"), "succeeded");
  assert.equal((await getOrder(id))!.order.status, "paid");
  assert.equal(await carStatus(), "sold");
});

test("deposit reserves the car, then the balance sells it", opts, async () => {
  const id = await order("deposit");
  await pay(id, "r1");
  let o = (await getOrder(id))!;
  assert.equal(o.order.status, "active");
  assert.ok(o.order.hold_until);
  assert.equal(await carStatus(), "reserved");
  await pay(id, "r2");
  o = (await getOrder(id))!;
  assert.equal(o.order.status, "paid");
  assert.equal(o.order.hold_until, null);
  assert.equal(await carStatus(), "sold");
});

test("installments sell the car on the down payment and finish after the last month", opts, async () => {
  const id = await order("installments", 12);
  await pay(id, "r0");
  assert.equal(await carStatus(), "sold");
  for (let i = 1; i <= 12; i++) {
    assert.equal((await getOrder(id))!.order.status, "active");
    await pay(id, `r${i}`);
  }
  assert.equal((await getOrder(id))!.order.status, "paid");
  await assert.rejects(startPayment(id, "test"), OrderError);
});

test("two people paying at the same moment: one gets the car, the other is marked for refund", opts, async () => {
  const opened = [];
  for (const id of [await order(), await order("deposit")]) opened.push(await startPayment(id, "test"));
  const results = await Promise.all(opened.map((p, i) => confirmPayment(p.paymentId, p.charge.amount, `r${i}`)));
  assert.deepEqual(results.sort(), ["needs_refund", "succeeded"]);
});

test("paying the same charge twice marks the second payment for refund", opts, async () => {
  const id = await order("deposit");
  const a = await startPayment(id, "test");
  const b = await startPayment(id, "test");
  assert.equal(await confirmPayment(a.paymentId, a.charge.amount, "a"), "succeeded");
  assert.equal(await confirmPayment(b.paymentId, b.charge.amount, "b"), "needs_refund");
  assert.equal((await getOrder(id))!.charges.filter((c) => c.status === "paid").length, 1);
});

test("a wrong amount never counts as paid", opts, async () => {
  const { paymentId } = await startPayment(await order(), "test");
  assert.equal(await confirmPayment(paymentId, 1, "r"), "needs_refund");
  assert.equal(await carStatus(), "available");
});

test("a stale price, a sold car and a cancelled order are all refused", opts, async () => {
  await assert.rejects(order("full", null, 5), /price has changed/);
  const late = await order();
  const gone = await order();
  await cancelOrder(gone);
  await assert.rejects(startPayment(gone, "test"), /cancelled/);
  await recordOfflinePayment(await order(), "cash", "receipt 1");
  assert.equal(await carStatus(), "sold");
  await assert.rejects(startPayment(late, "test"), /taken by someone else/);
  await assert.rejects(recordOfflinePayment(late, "cash", ""), OrderError);
  await assert.rejects(order(), /no longer available/);
});

test("releasing a held car puts it back on sale; cancelling an unpaid order leaves others alone", opts, async () => {
  const held = await order("deposit");
  const unpaid = await order();
  await pay(held, "r1");
  await extendHold(held);
  await cancelOrder(unpaid);
  assert.equal(await carStatus(), "reserved");
  await cancelOrder(held);
  assert.equal(await carStatus(), "available");
});

test("a hold keeps the length the customer agreed to, counted from the day they pay", opts, async () => {
  const id = await order("deposit");
  // The order was placed 5 days ago, and staff have since changed the setting.
  await query("update charges set due_date = due_date - 5 where order_id = $1", [id]);
  await query("update settings set hold_days = 30");
  await pay(id, "r1");
  await query("update settings set hold_days = 7");
  const { order: o, charges } = (await getOrder(id))!;
  assert.equal(o.hold_until, addDays(today(), 7));
  assert.equal(charges[1].due_date, o.hold_until);
});
