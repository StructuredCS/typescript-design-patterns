// Step 1 — the bug.
// One function knows every shipping method. Someone added "drone"
// to the union. Nobody touched shippingCost(). Drone ships free.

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
    default:
      return 0;
  }
}

// ---- demo: npm run strategy:bug ----
const methods: ShippingMethod[] = ["standard", "express", "pickup", "drone"];
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const method of methods) {
    const cost = shippingCost({ subtotal: 3200, weightKg: 2.4, method });
    console.log(method.padEnd(9), dollars(cost).padStart(7));
  }
}
