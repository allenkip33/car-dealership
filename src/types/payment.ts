export const PLANS = ["full", "deposit", "installments"] as const;
export type Plan = (typeof PLANS)[number];

export const PLAN_LABELS: Record<Plan, string> = {
  full: "Full price",
  deposit: "Deposit",
  installments: "Monthly installments",
};

export type ChargeKind = "full" | "deposit" | "balance" | "down_payment" | "monthly";

/** One amount the customer owes, with the day it is due (YYYY-MM-DD). */
export interface Charge {
  seq: number;
  kind: ChargeKind;
  amount: number;
  due_date: string;
}

export interface SavedCharge extends Charge {
  id: number;
  status: "due" | "paid" | "cancelled";
  paid_at: Date | null;
}

export interface PaymentSettings {
  deposit_percent: number;
  down_payment_percent: number;
  annual_interest_percent: number;
  month_options: number[];
  hold_days: number;
  bank_details: string;
}

export type OrderStatus = "pending" | "active" | "paid" | "cancelled";

export interface Order {
  id: string;
  car_id: number;
  plan: Plan;
  months: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  extras: import("./customization.ts").Customization;
  price: number;
  interest: number;
  total: number;
  status: OrderStatus;
  hold_until: string | null;
  created_at: Date;
}

export type PaymentStatus = "pending" | "succeeded" | "failed" | "needs_refund" | "refunded";
