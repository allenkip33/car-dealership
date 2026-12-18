import type { CustomOption, Customization } from "../types/customization.ts";
import { toMinor } from "./money.ts";

// Change names and prices here. "original" always means: leave the car as it is.
export const PAINTS: CustomOption[] = [
  { id: "original", name: "Original paint", price: 0 },
  { id: "gold", name: "Champagne gold", price: toMinor(1400), hex: "#cdb27a" },
  { id: "brown", name: "Walnut brown", price: toMinor(1200), hex: "#4a2a17" },
  { id: "black", name: "Piano black", price: toMinor(1200), hex: "#0c0b0b" },
  { id: "ivory", name: "Ivory", price: toMinor(1200), hex: "#efe8d6" },
  { id: "burgundy", name: "Burgundy", price: toMinor(1300), hex: "#5a0f1c" },
  { id: "green", name: "Racing green", price: toMinor(1300), hex: "#143524" },
];

export const WHEELS: CustomOption[] = [
  { id: "original", name: "Original wheels", price: 0 },
  { id: "multi", name: "Ten-spoke silver", price: toMinor(900) },
  { id: "gold", name: "Five-spoke gold", price: toMinor(1250) },
];

export const INTERIORS: CustomOption[] = [
  { id: "original", name: "Original interior", price: 0, hex: "#3a3531" },
  { id: "tan", name: "Tan leather", price: toMinor(1800), hex: "#a9713f" },
  { id: "cream", name: "Cream leather", price: toMinor(1800), hex: "#e2d3b1" },
  { id: "red", name: "Oxblood leather", price: toMinor(1900), hex: "#5d1a1a" },
];

export const ORIGINAL: Customization = { paint: "original", wheels: "original", interior: "original" };

const find = (list: CustomOption[], id: string) => list.find((o) => o.id === id);

/** Turns anything (a web address, a form) into a valid choice, or null if an option doesn't exist. */
export function parseCustomization(input: Partial<Record<keyof Customization, unknown>>): Customization | null {
  const pick = { ...ORIGINAL };
  for (const [key, list] of [["paint", PAINTS], ["wheels", WHEELS], ["interior", INTERIORS]] as const) {
    const id = input[key];
    if (id === undefined) continue;
    if (typeof id !== "string" || !find(list, id)) return null;
    pick[key] = id;
  }
  return pick;
}

/** The paid extras in a choice, with their prices. */
export function chosenExtras(pick: Customization): CustomOption[] {
  return [find(PAINTS, pick.paint), find(WHEELS, pick.wheels), find(INTERIORS, pick.interior)].filter(
    (o): o is CustomOption => !!o && o.price > 0,
  );
}

export const extrasPrice = (pick: Customization) => chosenExtras(pick).reduce((sum, o) => sum + o.price, 0);
