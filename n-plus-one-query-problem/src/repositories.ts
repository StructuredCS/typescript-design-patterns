// Step 1: one repository per table. Each method sends one SQL query to Postgres.
import type { Pool } from "./postgres.ts";
import type { Loan, Member } from "./db.ts";

export interface LoanRepository {
  overdue(today: string): Promise<Loan[]>;
}

export interface MemberRepository {
  findById(id: number): Promise<Member | undefined>;
}

export function pgLoans(db: Pool): LoanRepository {
  return {
    async overdue(today) {
      const { rows } = await db.query(`
        SELECT id, book_id AS "bookId", member_id AS "memberId",
               due_on AS "dueOn"
        FROM loans
        WHERE returned_at IS NULL AND due_on < $1
        ORDER BY due_on, id`, [today]);
      return rows;
    },
  };
}

export function pgMembers(db: Pool): MemberRepository {
  return {
    async findById(id) {
      const { rows } = await db.query(`
        SELECT id, name, email FROM members WHERE id = $1`, [id]);
      return rows[0];
    },
  };
}
