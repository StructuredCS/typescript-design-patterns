import { test } from "node:test";
import assert from "node:assert/strict";

import * as step1 from "../src/1-switch.ts";
import * as step2 from "../src/2-exhaustive.ts";
import * as step3 from "../src/3-classes.ts";
import * as step4 from "../src/4-functions.ts";
import { freeOver, holidayStandard } from "../src/5-factories.ts";
import * as step6 from "../src/6-class-behind-function.ts";

const order = { subtotal: 3200, weightKg: 2.4 };

test("step 1: the default branch gives drone free shipping (the bug)", () => {
  assert.equal(step1.shippingCost({ ...order, method: "drone" }), 0);
});

test("step 2: exhaustive switch prices every method", () => {
  assert.equal(step2.shippingCost({ ...order, method: "standard" }), 599);
  assert.equal(step2.shippingCost({ ...order, method: "express" }), 1949);
  assert.equal(step2.shippingCost({ ...order, method: "drone" }), 999);
});

test("step 3: textbook classes agree with the switch", () => {
  const calc = new step3.ShippingCalculator(new step3.StandardShipping());
  assert.equal(calc.calculate({ ...order, method: "standard" }), 599);
  calc.setStrategy(new step3.ExpressShipping());
  assert.equal(calc.calculate({ ...order, method: "express" }), 1949);
});

test("step 4: the context works with whichever function it gets", () => {
  const o = { ...order, method: "express" as const };
  assert.equal(step4.checkoutTotal(o, step4.strategies[o.method]), 3200 + 1949);
  assert.equal(step4.checkoutTotal(o, step4.pickup), 3200);
});

test("step 4: any object with the right shape is a strategy (structural typing)", () => {
  const legacy = new step3.StandardShipping();
  const fn: step4.ShippingStrategy = (o) => legacy.calculate({ ...o, method: "standard" });
  assert.equal(fn({ ...order, method: "standard" }), 599);
});

test("step 5: freeOver is configured by its arguments", () => {
  assert.equal(freeOver(5000, 599)({ ...order, method: "standard" }), 599);
  assert.equal(holidayStandard({ ...order, method: "standard" }), 0);
});

test("step 6: a class behind a function keeps `this`", async () => {
  const freight = new step6.FreightRates(step6.fakeApi);
  await freight.refresh();
  const s = step6.buildStrategies(freight);
  assert.equal(s.freight({ ...order, method: "freight" }), 3400);
});

test("step 6: passing the bare method loses `this`", async () => {
  const freight = new step6.FreightRates(step6.fakeApi);
  await freight.refresh();
  const unbound: step6.ShippingStrategy = freight.cost;
  assert.throws(() => unbound({ ...order, method: "freight" }), TypeError);
});
