// Step 5 — a strategy that needs settings: a function that returns a function.
// The outer parameters play the constructor; the closure plays the private field.

import type { Order, ShippingStrategy } from "./4-functions.ts";

export const freeOver =
  (threshold: number, fee: number): ShippingStrategy =>
  (o: Order) =>
    o.subtotal >= threshold ? 0 : fee;

export const standard = freeOver(5000, 599);
export const holidayStandard = freeOver(3000, 599);
