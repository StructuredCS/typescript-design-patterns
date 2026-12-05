// Step 9: a report. SQL is the right tool; a query function is enough.
// Run: npm run repo:report
import type { DatabaseSync } from "node:sqlite";
import { openLibrary } from "./db.ts";

export function topBooks(db: DatabaseSync, limit: number) {
  return db.prepare(`
    SELECT b.title, COUNT(*) AS loans
    FROM loans l JOIN books b ON b.id = l.book_id
    GROUP BY b.id
    ORDER BY loans DESC, b.title
    LIMIT ?`,
  ).all(limit) as { title: string; loans: number }[];
}

for (const { title, loans } of topBooks(openLibrary({ history: 20_000 }), 3)) {
  console.log(title.padEnd(12), loans);
}
