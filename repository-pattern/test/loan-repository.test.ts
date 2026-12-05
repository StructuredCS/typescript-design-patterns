// One set of tests, run against both implementations.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOOKS, LOANS, openLibrary } from "../src/db.ts";
import { sqliteLoans } from "../src/4-loan-repository.ts";
import { memoryLoans } from "../src/7-memory-loans-fixed.ts";

const stores = {
  sqlite: () => sqliteLoans(openLibrary()),
  memory: () => memoryLoans(BOOKS, [...LOANS]),
};

for (const [name, make] of Object.entries(stores)) {
  test(`${name}: lost books aren't active loans`, () => {
    assert.equal(make().activeLoans(42), 2);
  });

  test(`${name}: a book that's out is on loan`, () => {
    assert.equal(make().isOnLoan(1), true);
    assert.equal(make().isOnLoan(7), false);
  });

  test(`${name}: add puts a book on loan`, () => {
    const loans = make();
    assert.deepEqual(loans.add(7, 5), { id: 4, bookId: 7, memberId: 5 });
    assert.equal(loans.isOnLoan(7), true);
  });

  test(`${name}: findBook returns undefined for a missing book`, () => {
    assert.equal(make().findBook(99), undefined);
    assert.deepEqual({ ...make().findBook(7) }, { id: 7, title: "Middlemarch" });
  });
}
