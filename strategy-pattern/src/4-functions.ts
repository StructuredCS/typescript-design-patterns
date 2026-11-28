// Step 4 — the same pattern in TypeScript: a strategy is a function.
// A one-method interface IS a function type.

export type ShippingMethod = "standard" | "express" | "pickup" | "drone";

export interface Order {
  subtotal: number; // cents
  weightKg: number;
  method: ShippingMethod;
}

export type ShippingStrategy = (order: Order) => number;

export const standard: ShippingStrategy = (o) =>
  o.subtotal >= 5000 ? 0 : 599;
export const express: ShippingStrategy = (o) =>
  1499 + Math.ceil(o.weightKg) * 150;
export const pickup: ShippingStrategy = () => 0;
export const drone: ShippingStrategy = () => 999;

export const strategies: Record<ShippingMethod, ShippingStrategy> = {
  standard,
  express,
  pickup,
  drone,
};

// The context: it doesn't know which strategy it got.
export function checkoutTotal(order: Order, shipping: ShippingStrategy): number {
  return order.subtotal + shipping(order);
}

// At the call site:
// checkoutTotal(order, strategies[order.method]);
