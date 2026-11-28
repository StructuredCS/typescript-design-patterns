// Intentionally does NOT compile: npm run strategy:record

type ShippingMethod = "standard" | "express" | "pickup" | "drone";

interface Order {
  subtotal: number; // cents
  weightKg: number;
  method: ShippingMethod;
}

type ShippingStrategy = (order: Order) => number;

const standard: ShippingStrategy = (o) => (o.subtotal >= 5000 ? 0 : 599);
const express: ShippingStrategy = (o) => 1499 + Math.ceil(o.weightKg) * 150;
const pickup: ShippingStrategy = () => 0;

export const strategies: Record<ShippingMethod, ShippingStrategy> = {
  standard,
  express,
  pickup,
};
