// Step 5: the route asks the repository. No SQL, no database import.
// Run: npm run repo:route
import express from "express";
import { fileURLToPath } from "node:url";
import { openLibrary } from "./db.ts";
import { show } from "./http.ts";
import { type LoanRepository, sqliteLoans } from "./4-loan-repository.ts";

export function createApp(loans: LoanRepository) {
  const app = express().use(express.json());

  app.post("/loans", (req, res) => {
    const { bookId, memberId } = req.body;

    const book = loans.findBook(bookId);
    if (!book) return res.status(404).json({ error: "No such book" });

    if (loans.isOnLoan(bookId))
      return res.status(409).json({ error: "Already on loan" });

    if (loans.activeLoans(memberId) >= 3)
      return res.status(409).json({ error: "Loan limit reached" });

    res.status(201).json(loans.add(bookId, memberId));
  });

  app.get("/members/:id/loans", (req, res) => {
    res.json({ active: loans.activeLoans(Number(req.params.id)) });
  });

  return app;
}

// Run the demo only when this file is the entry point (not when imported).
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createApp(sqliteLoans(openLibrary()));
  await show(app, "GET", "/members/42/loans");
  await show(app, "POST", "/loans", { bookId: 7, memberId: 42 });
  await show(app, "POST", "/loans", { bookId: 7, memberId: 5 });
}
