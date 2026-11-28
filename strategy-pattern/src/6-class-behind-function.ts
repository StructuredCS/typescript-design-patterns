// Step 6 — when a class earns its place: state, a dependency, a lifecycle.
// The strategy TYPE stays a function. The class is how you build one.

export type ShippingMethod =
  | "standard"
  | "express"
  | "pickup"
  | "drone"
  | "freight";

export interface Order {
  subtotal: number; // cents
  weightKg: number;
  method: ShippingMethod;
}

export type ShippingStrategy = (order: Order) => number;

export interface RatesApi {
  fetchRates(): Promise<Map<number, number>>; // kg -> cents
}

export class FreightRates {
  private rates = new Map<number, number>(); // kg -> cents

  constructor(private api: RatesApi) {}

  async refresh(): Promise<void> {
    this.rates = await this.api.fetchRates();
  }

  cost(order: Order): number {
    const rate = this.rates.get(Math.ceil(order.weightKg));
    if (rate === undefined) throw new Error("No freight rate");
    return rate;
  }
}

export const freeOver =
  (threshold: number, fee: number): ShippingStrategy =>
  (o) =>
    o.subtotal >= threshold ? 0 : fee;

export const express: ShippingStrategy = (o) =>
  1499 + Math.ceil(o.weightKg) * 150;

export function buildStrategies(
  freight: FreightRates,
): Record<ShippingMethod, ShippingStrategy> {
  return {
    standard: freeOver(5000, 599),
    express,
    pickup: () => 0,
    drone: () => 999,
    freight: (o) => freight.cost(o), // hand out a function, keep `this`
  };
}

// A stand-in for the carrier's HTTP API.
export const fakeApi: RatesApi = {
  fetchRates: async () => new Map([[1, 2500], [2, 2900], [3, 3400], [4, 3900]]),
};

// ---- demo: npm run strategy:fixed ----
if (import.meta.url === `file://${process.argv[1]}`) {
  const freight = new FreightRates(fakeApi);
  await freight.refresh(); // at startup, then on a timer
  const strategies = buildStrategies(freight);
  const order: Order = { subtotal: 3200, weightKg: 2.4, method: "freight" };
  console.log("freight", `$${(strategies[order.method](order) / 100).toFixed(2)}`);
}
