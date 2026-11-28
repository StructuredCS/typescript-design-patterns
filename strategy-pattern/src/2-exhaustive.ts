// Step 2 — the honest fix for a CLOSED set: an exhaustive switch.
// The `never` check turns a forgotten case into a compile error.
// (See ../broken/2-exhaustive-missing-drone.ts for the error.)

export type ShippingMethod = "standard" | "express" | "pickup" | "drone";

export interface Order {
  subtotal: number; // cents
  weightKg: number;
  method: ShippingMethod;
}

export function shippingCost(order: Order): number {
  switch (order.method) {
    case "standard":
      return order.subtotal >= 5000 ? 0 : 599;
    case "express":
      return 1499 + Math.ceil(order.weightKg) * 150;
    case "pickup":
      return 0;
    case "drone":
      return 999;
    default: {
      const unhandled: never = order.method;
      throw new Error(`No shipping rule for ${unhandled}`);
    }
  }
}
