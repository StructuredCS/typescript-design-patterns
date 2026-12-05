// Broken on purpose: a second implementation that forgot one question.
// Run: npm run repo:missing  (expect a compile error)
import type { Book, Loan } from "../src/db.ts";
import type { LoanRepository } from "../src/4-loan-repository.ts";

export function memoryLoans(books: Book[], loans: Loan[]): LoanRepository {
  return {
    findBook: (bookId) => books.find((b) => b.id === bookId),

    isOnLoan: (bookId) =>
      loans.some((l) => l.bookId === bookId && !l.returnedAt),

    add(bookId, memberId) {
      const loan = { id: loans.length + 1, bookId, memberId };
      loans.push(loan);
      return loan;
    },
  };
}
