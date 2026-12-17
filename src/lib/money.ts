export const CURRENCY = (process.env.NEXT_PUBLIC_CURRENCY || "USD").toUpperCase();

const digits =
  new Intl.NumberFormat("en", { style: "currency", currency: CURRENCY }).resolvedOptions()
    .maximumFractionDigits ?? 2;

const factor = 10 ** digits;

/** Formats an amount held in the smallest unit. Cents show only when there are any. */
export function formatMoney(minor: number): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: minor % factor === 0 ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(minor / factor);
}

export const toMinor = (major: number) => Math.round(major * factor);
export const toMajor = (minor: number) => minor / factor;
