// Step 7: the in-memory repository, fixed. Lost books don't count as active loans.
// Run: npm run repo:memory
import { fileURLToPath } from "node:url";
import { BOOKS, LOANS, type Book, type Loan, openLibrary } from "./db.ts";
import { show } from "./http.ts";
import { type LoanRepository, sqliteLoans } from "./4-loan-repository.ts";
import { createApp } from "./5-checkout-route.ts";

export function memoryLoans(books: Book[], loans: Loan[]): LoanRepository {
  return {
    findBook: (bookId) => books.find((b) => b.id === bookId),

    isOnLoan: (bookId) =>
      loans.some((l) => l.bookId === bookId && !l.returnedAt),

    activeLoans: (memberId) =>
      loans.filter((l) =>
        l.memberId === memberId && !l.returnedAt && !l.lostAt,
      ).length,

    add(bookId, memberId) {
      const loan = { id: loans.length + 1, bookId, memberId };
      loans.push(loan);
      return loan;
    },
  };
}

// Run the demo only when this file is the entry point (not when imported).
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const checkout = { bookId: 7, memberId: 42 };
  const sqlite = createApp(sqliteLoans(openLibrary()));
  const memory = createApp(memoryLoans(BOOKS, [...LOANS]));
  await show(sqlite, "POST", "/loans", checkout, "sqlite  ");
  await show(memory, "POST", "/loans", checkout, "memory  ");
}
