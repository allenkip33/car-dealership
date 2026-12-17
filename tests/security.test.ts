import assert from "node:assert/strict";
import { test } from "node:test";
import Stripe from "stripe";
import { getProvider } from "../src/lib/payments.ts";
import { createToken, passwordMatches, tokenIsValid } from "../src/lib/session.ts";

process.env.ADMIN_PASSWORD = "correct horse battery";
process.env.SESSION_SECRET = "x".repeat(40);

test("staff sessions reject tampering, expiry and a changed password", () => {
  const token = createToken();
  assert.ok(tokenIsValid(token));
  assert.ok(!tokenIsValid(undefined));
  assert.ok(!tokenIsValid(`9${token}`));
  assert.ok(!tokenIsValid(token, Date.now() + 13 * 3_600_000));
  assert.ok(passwordMatches("correct horse battery"));
  assert.ok(!passwordMatches("wrong"));
  process.env.ADMIN_PASSWORD = "a different password";
  assert.ok(!tokenIsValid(token));
});

test("test payments are off on a live site", () => {
  process.env.PAYMENT_PROVIDER = "test";
  assert.equal(getProvider()?.name, "test");
  Object.assign(process.env, { NODE_ENV: "production" });
  assert.equal(getProvider(), null);
  Object.assign(process.env, { NODE_ENV: "test" });
});

test("Stripe messages count only when signed and paid", () => {
  Object.assign(process.env, { PAYMENT_PROVIDER: "stripe", STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" });
  const provider = getProvider()!;
  const read = (payment_status: string, secret = "whsec_x") => {
    const payload = JSON.stringify({
      id: "evt_1", object: "event", type: "checkout.session.completed",
      data: { object: { id: "cs_1", client_reference_id: "p1", payment_status, currency: "usd", amount_total: 5000 } },
    });
    const header = new Stripe("sk_test_x").webhooks.generateTestHeaderString({ payload, secret });
    return provider.readWebhook(payload, new Headers({ "stripe-signature": header }));
  };
  assert.deepEqual(read("paid"), { type: "paid", paymentId: "p1", amount: 5000, ref: "cs_1" });
  assert.deepEqual(read("unpaid"), { type: "ignored" });
  assert.throws(() => read("paid", "whsec_forged"));
});
