import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_HOURS = 12;

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

function secret(): string {
  const { ADMIN_PASSWORD, SESSION_SECRET } = process.env;
  if (!SESSION_SECRET || SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  // Including the password means changing it signs everyone out.
  return `${SESSION_SECRET}:${ADMIN_PASSWORD}`;
}

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function passwordMatches(given: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || real.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  return same(given, real);
}

export function createToken(now = Date.now()): string {
  const expires = String(now + SESSION_HOURS * 3_600_000);
  return `${expires}.${sign(expires)}`;
}

export function tokenIsValid(token: string | undefined, now = Date.now()): boolean {
  const [expires, signature] = token?.split(".") ?? [];
  if (!expires || !signature) return false;
  return same(signature, sign(expires)) && Number(expires) > now;
}
