// Step 4: fix with a batch. When the members can't be joined in (another service,
// another database), ask for all of them at once: two queries, not 1 + N.
// Run: npm run n1:batch
import express from "express";
import { TODAY, type Member } from "./db.ts";
import type { Pool } from "./postgres.ts";
import { type LoanRepository, pgLoans } from "./repositories.ts";

export interface MemberRepository {
  findByIds(ids: number[]): Promise<Member[]>;
}

export function pgMembers(db: Pool): MemberRepository {
  return {
    async findByIds(ids) {
      const { rows } = await db.query(`
        SELECT id, name, email FROM members
        WHERE id = ANY($1)`, [ids]);
      return rows;
    },
  };
}

export function createApp(loans: LoanRepository, members: MemberRepository) {
  const app = express();

  app.get("/loans/overdue", async (req, res) => {
    const overdue = await loans.overdue(TODAY);
    const ids = [...new Set(overdue.map((loan) => loan.memberId))];
    const found = await members.findByIds(ids);
    const byId = new Map(found.map((member) => [member.id, member]));
    res.json(overdue.map((loan) => ({ ...loan, member: byId.get(loan.memberId) })));
  });

  return app;
}

if (process.argv[1] === import.meta.filename) {
  const { measure } = await import("./measure.ts");
  const { sqliteLoans, sqliteMembers } = await import("./sqlite.ts");
  await measure({
    postgres: (db) => createApp(pgLoans(db), pgMembers(db)),
    sqlite: (db) => createApp(sqliteLoans(db), sqliteMembers(db)),
  });
}
