import type { ChargeKind } from "@/types/payment";

export const CHARGE_LABELS: Record<ChargeKind, string> = {
  full: "Full price",
  deposit: "Deposit",
  balance: "Remaining balance",
  down_payment: "Down payment",
  monthly: "Monthly payment",
};
