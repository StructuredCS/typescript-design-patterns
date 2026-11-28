// Step 3 — the textbook Strategy pattern, translated from Java.
// It works. Count the ceremony: an interface, three classes,
// a context class, and every class has exactly one method.

export type ShippingMethod = "standard" | "express" | "pickup";

export interface Order {
  subtotal: number; // cents
  weightKg: number;
  method: ShippingMethod;
}

export interface ShippingStrategy {
  calculate(order: Order): number;
}

export class StandardShipping implements ShippingStrategy {
  calculate(order: Order): number {
    return order.subtotal >= 5000 ? 0 : 599;
  }
}

export class ExpressShipping implements ShippingStrategy {
  calculate(order: Order): number {
    return 1499 + Math.ceil(order.weightKg) * 150;
  }
}

export class PickupShipping implements ShippingStrategy {
  calculate(): number {
    return 0;
  }
}

export class ShippingCalculator {
  constructor(private strategy: ShippingStrategy) {}

  setStrategy(strategy: ShippingStrategy): void {
    this.strategy = strategy;
  }

  calculate(order: Order): number {
    return this.strategy.calculate(order);
  }
}

// TypeScript checks shapes, not names: `implements` was never required.
export const pickupLiteral: ShippingStrategy = {
  calculate: () => 0,
}; // no class, no implements
