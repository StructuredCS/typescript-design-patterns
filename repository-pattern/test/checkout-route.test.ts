// The checkout rules, run against the in-memory repository: no database file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOOKS, LOANS } from "../src/db.ts";
import { request } from "../src/http.ts";
import { createApp } from "../src/5-checkout-route.ts";
import { memoryLoans } from "../src/7-memory-loans-fixed.ts";

const app = () => createApp(memoryLoans(BOOKS, [...LOANS]));

test("checks out an available book", async () => {
  const res = await request(app(), "POST", "/loans", { bookId: 7, memberId: 42 });
  assert.equal(res.status, 201);
});

test("404 for a book that doesn't exist", async () => {
  const res = await request(app(), "POST", "/loans", { bookId: 99, memberId: 42 });
  assert.equal(res.status, 404);
});

test("409 for a book that's already on loan", async () => {
  const res = await request(app(), "POST", "/loans", { bookId: 1, memberId: 5 });
  assert.deepEqual([res.status, res.body], [409, '{"error":"Already on loan"}']);
});

test("409 at the loan limit of 3", async () => {
  const a = app();
  await request(a, "POST", "/loans", { bookId: 7, memberId: 42 });
  const res = await request(a, "POST", "/loans", { bookId: 6, memberId: 42 });
  assert.deepEqual([res.status, res.body], [409, '{"error":"Loan limit reached"}']);
});
