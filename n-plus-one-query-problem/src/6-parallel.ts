// Step 6: "just use Promise.all". The lookups run in parallel, but it's still one query per loan:
// 1,001 queries, spread over the pool's connections (10 by default in node-postgres).
// Run: npm run n1:parallel
import express from "express";
import { TODAY } from "./db.ts";
import type { LoanRepository, MemberRepository } from "./repositories.ts";

export function createApp(loans: LoanRepository, members: MemberRepository) {
  const app = express();

  app.get("/loans/overdue", async (req, res) => {
    const overdue = await loans.overdue(TODAY);
    const rows = await Promise.all(overdue.map(async (loan) => ({
      ...loan,
      member: await members.findById(loan.memberId),
    })));
    res.json(rows);
  });

  return app;
}

if (process.argv[1] === import.meta.filename) {
  const { measure } = await import("./measure.ts");
  const { pgLoans, pgMembers } = await import("./repositories.ts");
  const { sqliteLoans, sqliteMembers } = await import("./sqlite.ts");
  await measure({
    postgres: (db) => createApp(pgLoans(db), pgMembers(db)),
    sqlite: (db) => createApp(sqliteLoans(db), sqliteMembers(db)),
  });
}
