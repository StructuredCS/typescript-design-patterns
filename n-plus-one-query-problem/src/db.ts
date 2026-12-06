// What every step shares: the row types, "today", the schema, and the library's rows:
// 400 members, 1,500 books, and 1,500 loans still out. 1,000 of them are overdue.
import { readFileSync } from "node:fs";

export type Member = { id: number; name: string; email: string };
export type Loan = { id: number; bookId: number; memberId: number; dueOn: string };

export const TODAY = "2026-12-14";
export const SCHEMA = readFileSync(new URL("schema.sql", import.meta.url), "utf8");

const names = ["Ada", "Grace", "Alan", "Edsger", "Barbara", "Donald", "Frances", "Ken"];
export const MEMBERS: Member[] = Array.from({ length: 400 }, (_, i) => ({
  id: i + 1,
  name: `${names[(i + 1) % names.length]} ${i + 1}`,
  email: `member${i + 1}@example.com`,
}));
export const BOOKS = Array.from({ length: 1500 }, (_, i) => ({ id: i + 1, title: `Book ${i + 1}` }));
export const LOANS: Loan[] = Array.from({ length: 1500 }, (_, i) => ({
  id: i + 1,
  bookId: i + 1,
  memberId: 1 + ((i * 37) % 400),
  dueOn: ["2026-09-15", "2026-10-15", "2026-12-28"][i % 3],
}));
