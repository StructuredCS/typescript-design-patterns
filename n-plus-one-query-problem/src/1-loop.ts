// Step 1: the overdue-loans route. One query for the list, then one per loan.
// Run: npm run n1:loop
import express from "express";
import { TODAY } from "./db.ts";
import type { LoanRepository, MemberRepository } from "./repositories.ts";

export function createApp(loans: LoanRepository, members: MemberRepository) {
  const app = express();

  app.get("/loans/overdue", async (req, res) => {
    const overdue = await loans.overdue(TODAY);
    const rows = [];
    for (const loan of overdue) {
      const member = await members.findById(loan.memberId);
      rows.push({ ...loan, member });
    }
    res.json(rows);
  });

  return app;
}

if (process.argv[1] === import.meta.filename) {
  const { startPostgres } = await import("./postgres.ts");
  const { countQueries } = await import("./count.ts");
  const { get } = await import("./http.ts");
  const { pgLoans, pgMembers } = await import("./repositories.ts");
  const { db, stop } = await startPostgres();
  const counter = countQueries(db);
  const { status, body } = await get(createApp(pgLoans(db), pgMembers(db)), "/loans/overdue");
  console.log(`GET /loans/overdue → ${status}, ${body.length.toLocaleString("en-US")} overdue loans`);
  console.log(`queries: ${counter.queries.toLocaleString("en-US")}`);
  await stop();
}
