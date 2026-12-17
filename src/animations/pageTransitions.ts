import type { Variants } from "motion/react";

/** Used when a choice swaps one block of details for another. */
export const swap: Variants = {
  hidden: { opacity: 0, height: 0 },
  shown: { opacity: 1, height: "auto", transition: { duration: 0.22, ease: "easeOut" } },
};
