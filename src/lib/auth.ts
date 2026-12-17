import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createToken, SESSION_HOURS, tokenIsValid } from "./session.ts";

const COOKIE = "staff_session";

export async function isStaff(): Promise<boolean> {
  return tokenIsValid((await cookies()).get(COOKIE)?.value);
}

/** Every staff page and every staff action calls this itself. */
export async function requireStaff(): Promise<void> {
  if (!(await isStaff())) redirect("/admin/login");
}

export async function startSession(): Promise<void> {
  (await cookies()).set(COOKIE, createToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
