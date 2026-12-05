// Step 1: SQL written straight into the route handlers.
// Run: npm run repo:bug
import express from "express";
import { openLibrary } from "./db.ts";
import { show } from "./http.ts";

const db = openLibrary();
const app = express().use(express.json());

app.post("/loans", (req, res) => {
  const { bookId, memberId } = req.body;

  const book = db.prepare(`
    SELECT id, title FROM books WHERE id = ?`).get(bookId);
  if (!book) return res.status(404).json({ error: "No such book" });

  const onLoan = db.prepare(`
    SELECT 1 FROM loans
    WHERE book_id = ? AND returned_at IS NULL`).get(bookId);
  if (onLoan) return res.status(409).json({ error: "Already on loan" });

  const { n } = db.prepare(`
    SELECT COUNT(*) AS n FROM loans
    WHERE member_id = ? AND returned_at IS NULL`,
  ).get(memberId) as { n: number };
  if (n >= 3) return res.status(409).json({ error: "Loan limit reached" });

  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO loans (book_id, member_id) VALUES (?, ?)`,
  ).run(bookId, memberId);
  res.status(201).json({ id, bookId, memberId });
});

app.get("/members/:id/loans", (req, res) => {
  const { n } = db.prepare(`
    SELECT COUNT(*) AS n FROM loans
    WHERE member_id = ? AND returned_at IS NULL
      AND lost_at IS NULL`,
  ).get(Number(req.params.id)) as { n: number };
  res.json({ active: n });
});

await show(app, "GET", "/members/42/loans");
await show(app, "POST", "/loans", { bookId: 7, memberId: 42 });
