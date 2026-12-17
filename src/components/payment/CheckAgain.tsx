"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Looks again every few seconds while the provider confirms a payment, then stops after two minutes. */
export function CheckAgain() {
  const router = useRouter();
  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => (++tries > 40 ? clearInterval(timer) : router.refresh()), 3000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
