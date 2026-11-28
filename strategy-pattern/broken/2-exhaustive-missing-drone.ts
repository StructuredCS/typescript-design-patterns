// Intentionally does NOT compile: npm run strategy:never

type ShippingMethod = "standard" | "express" | "pickup" | "drone";

interface Order {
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
    default: {
      const unhandled: never = order.method;
      throw new Error(`No shipping rule for ${unhandled}`);
    }
  }
}
