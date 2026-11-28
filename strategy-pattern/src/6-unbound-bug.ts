// The trap: passing a method as a function loses `this`.
// TypeScript compiles this. It crashes at runtime.
// (typescript-eslint's `unbound-method` rule catches it.)

import { FreightRates, express, fakeApi, freeOver } from "./6-class-behind-function.ts";
import type { Order, ShippingMethod, ShippingStrategy } from "./6-class-behind-function.ts";

const freight = new FreightRates(fakeApi);
await freight.refresh();

const strategies: Record<ShippingMethod, ShippingStrategy> = {
  standard: freeOver(5000, 599),
  express,
  pickup: () => 0,
  drone: () => 999,
  freight: freight.cost, // compiles. crashes.
};

const order: Order = { subtotal: 3200, weightKg: 2.4, method: "freight" };
console.log(strategies[order.method](order));
