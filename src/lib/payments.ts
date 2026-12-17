import Stripe from "stripe";
import { CURRENCY } from "./money.ts";

export interface CheckoutRequest {
  paymentId: string;
  amount: number;
  description: string;
  email: string;
  successUrl: string;
  cancelUrl: string;
}

export type ProviderEvent =
  | { type: "paid"; paymentId: string; amount: number; ref: string }
  | { type: "failed"; paymentId: string }
  | { type: "ignored" };

/** To add another payment company, write one of these and list it in getProvider below. */
export interface PaymentProvider {
  name: string;
  /** Opens a payment page hosted by the provider and returns its address. */
  createCheckout(request: CheckoutRequest): Promise<string>;
  /** Checks that a webhook really came from the provider. Throws if it didn't. */
  readWebhook(body: string, headers: Headers): ProviderEvent;
}

// Stripe counts these in hundredths although they have no smaller coin.
const stripeFactor = ["ISK", "UGX"].includes(CURRENCY) ? 100 : 1;

function stripeProvider(secretKey: string, webhookSecret: string): PaymentProvider {
  const stripe = new Stripe(secretKey);
  return {
    name: "stripe",
    async createCheckout(r) {
      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          customer_email: r.email,
          client_reference_id: r.paymentId,
          success_url: r.successUrl,
          cancel_url: r.cancelUrl,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: CURRENCY.toLowerCase(),
                unit_amount: r.amount * stripeFactor,
                product_data: { name: r.description },
              },
            },
          ],
        },
        { idempotencyKey: r.paymentId },
      );
      if (!session.url) throw new Error("Stripe did not return a payment page.");
      return session.url;
    },
    readWebhook(body, headers) {
      const event = stripe.webhooks.constructEvent(body, headers.get("stripe-signature") ?? "", webhookSecret);
      switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded": {
          const s = event.data.object;
          // Some methods finish checkout first and pay days later.
          if (s.payment_status !== "paid" || !s.client_reference_id) return { type: "ignored" };
          if (s.currency?.toUpperCase() !== CURRENCY) throw new Error("Payment arrived in an unexpected currency.");
          return { type: "paid", paymentId: s.client_reference_id, amount: (s.amount_total ?? 0) / stripeFactor, ref: s.id };
        }
        case "checkout.session.async_payment_failed":
        case "checkout.session.expired": {
          const id = event.data.object.client_reference_id;
          return id ? { type: "failed", paymentId: id } : { type: "ignored" };
        }
        default:
          return { type: "ignored" };
      }
    },
  };
}

/** Pretend payments for trying the site out. Never available on a live site. */
export const testPaymentsOn = () =>
  process.env.PAYMENT_PROVIDER === "test" && process.env.NODE_ENV !== "production";

const testProvider: PaymentProvider = {
  name: "test",
  createCheckout: async (r) => `/checkout/test/${r.paymentId}`,
  readWebhook: () => ({ type: "ignored" }),
};

/** The online payment provider, or null when customers can only pay through staff. */
export function getProvider(): PaymentProvider | null {
  if (testPaymentsOn()) return testProvider;
  if (process.env.PAYMENT_PROVIDER === "stripe") {
    const { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } = process.env;
    if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET) {
      throw new Error("Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to take payments with Stripe.");
    }
    return stripeProvider(STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET);
  }
  return null;
}
