// Broken on purpose: the same contract tests, against the in-memory repository
// as first written (step 6). Run: npm run repo:contract-bug  (expect a failure)
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOOKS, LOANS, openLibrary } from "../src/db.ts";
import { sqliteLoans } from "../src/4-loan-repository.ts";
import { memoryLoans } from "../src/6-memory-loans.ts";

const stores = {
  sqlite: () => sqliteLoans(openLibrary()),
  memory: () => memoryLoans(BOOKS, [...LOANS]),
};

for (const [name, make] of Object.entries(stores)) {
  test(`${name}: lost books aren't active loans`, () => {
    assert.equal(make().activeLoans(42), 2);
  });
}
