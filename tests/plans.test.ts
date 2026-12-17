import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, makeQuote } from "../src/lib/plans.ts";
import type { PaymentSettings } from "../src/types/payment.ts";

const settings: PaymentSettings = {
  deposit_percent: 10,
  down_payment_percent: 20,
  annual_interest_percent: 12,
  month_options: [12, 24, 36],
  hold_days: 7,
  bank_details: "",
};
const sum = (q: { charges: { amount: number }[] }) => q.charges.reduce((s, c) => s + c.amount, 0);

test("full price is one charge due today", () => {
  const q = makeQuote(2_000_000, "full", settings, "2026-12-17");
  assert.deepEqual(q.charges, [{ seq: 0, kind: "full", amount: 2_000_000, due_date: "2026-12-17" }]);
});

test("deposit splits the price and sets the balance date", () => {
  const q = makeQuote(1_999_999, "deposit", settings, "2026-12-28");
  assert.equal(q.charges[0].amount, 200_000);
  assert.equal(q.charges[1].due_date, "2027-01-04");
  assert.equal(sum(q), 1_999_999);
});

test("installments match the standard loan formula and add up exactly", () => {
  // 16,000.00 over 12 months at 1% a month is 1,421.58 a month.
  const q = makeQuote(2_000_000, "installments", settings, "2026-12-17", 12);
  assert.equal(q.charges.length, 13);
  assert.equal(q.charges[0].amount, 400_000);
  assert.equal(q.charges[1].amount, 142_158);
  assert.equal(sum(q), q.total);
  assert.equal(q.total, q.price + q.interest);
});

test("every price, rate and length adds up with no negative charge", () => {
  for (const price of [1, 99, 1_000_003, 4_567_891, 99_999_999])
    for (const rate of [0, 3.9, 12, 29.5])
      for (const months of [12, 24, 36]) {
        const q = makeQuote(price, "installments", { ...settings, annual_interest_percent: rate }, "2026-01-31", months);
        assert.equal(sum(q), q.total);
        assert.ok(q.charges.every((c) => c.amount >= 0));
        if (rate === 0) assert.equal(q.interest, 0);
      }
});

test("month ends do not spill into the next month", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2027-12-31", 2), "2028-02-29");
  assert.equal(addMonths("2026-12-17", 1), "2027-01-17");
});

test("only offered lengths are accepted", () => {
  assert.throws(() => makeQuote(2_000_000, "installments", settings, "2026-12-17", 13));
  assert.throws(() => makeQuote(0, "full", settings, "2026-12-17"));
});
