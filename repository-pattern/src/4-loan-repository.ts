// Step 4: a repository shaped by the questions the checkout route asks,
// and its SQLite implementation. The SQL for "active loan" lives here, once.
import type { DatabaseSync } from "node:sqlite";
import type { Book, Loan } from "./db.ts";

export interface LoanRepository {
  findBook(bookId: number): Book | undefined;
  isOnLoan(bookId: number): boolean;
  activeLoans(memberId: number): number;
  add(bookId: number, memberId: number): Loan;
}

export function sqliteLoans(db: DatabaseSync): LoanRepository {
  return {
    findBook: (bookId) =>
      db.prepare(`
        SELECT id, title FROM books WHERE id = ?`,
      ).get(bookId) as Book | undefined,

    isOnLoan: (bookId) =>
      db.prepare(`
        SELECT 1 FROM loans
        WHERE book_id = ? AND returned_at IS NULL`,
      ).get(bookId) !== undefined,

    activeLoans: (memberId) =>
      (db.prepare(`
        SELECT COUNT(*) AS n FROM loans
        WHERE member_id = ? AND returned_at IS NULL
          AND lost_at IS NULL`,
      ).get(memberId) as { n: number }).n,

    add(bookId, memberId) {
      const { lastInsertRowid } = db.prepare(`
        INSERT INTO loans (book_id, member_id) VALUES (?, ?)`,
      ).run(bookId, memberId);
      return { id: Number(lastInsertRowid), bookId, memberId };
    },
  };
}
