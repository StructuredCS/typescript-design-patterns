// Answers to the pause question (A and B). C is FreightRates in step 6.
// A and B stay functions. B reuses another strategy: strategies compose.

export interface Order {
  subtotal: number; // cents
  weightKg: number;
  isMember: boolean;
}

export type ShippingStrategy = (order: Order) => number;

const standard: ShippingStrategy = (o) =>
  o.subtotal >= 5000 ? 0 : 599;

export const sameDay: ShippingStrategy = () => 1999;

export const members: ShippingStrategy = (o) =>
  o.isMember ? 0 : standard(o);
