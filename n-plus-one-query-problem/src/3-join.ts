// Step 3: fix with a JOIN. The loan repository gets a method named after the
// question the route asks, and answers it with one query.
// Run: npm run n1:join
import express from "express";
import { TODAY, type Loan, type Member } from "./db.ts";
import type { Pool } from "./postgres.ts";
import * as step1 from "./repositories.ts";

export type OverdueLoan = Loan & { member: Member };

export interface LoanRepository extends step1.LoanRepository {
  overdueWithMembers(today: string): Promise<OverdueLoan[]>;
}

export function pgLoans(db: Pool): LoanRepository {
  return {
    ...step1.pgLoans(db),
    async overdueWithMembers(today) {
      const { rows } = await db.query(`
        SELECT l.id, l.book_id AS "bookId", l.member_id AS "memberId",
               l.due_on AS "dueOn", m.name, m.email
        FROM loans l JOIN members m ON m.id = l.member_id
        WHERE l.returned_at IS NULL AND l.due_on < $1
        ORDER BY l.due_on, l.id`, [today]);
      return rows.map(({ name, email, ...loan }) =>
        ({ ...loan, member: { id: loan.memberId, name, email } }));
    },
  };
}

export function createApp(loans: LoanRepository) {
  const app = express();

  app.get("/loans/overdue", async (req, res) => {
    res.json(await loans.overdueWithMembers(TODAY));
  });

  return app;
}

if (process.argv[1] === import.meta.filename) {
  const { measure } = await import("./measure.ts");
  const { sqliteLoans } = await import("./sqlite.ts");
  await measure({
    postgres: (db) => createApp(pgLoans(db)),
    sqlite: (db) => createApp(sqliteLoans(db)),
  });
}
