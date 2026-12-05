// The library database used by every step: books, and loans of books to members.
import { DatabaseSync } from "node:sqlite";

export type Book = { id: number; title: string };
export type Loan = {
  id: number;
  bookId: number;
  memberId: number;
  returnedAt?: string;
  lostAt?: string;
};

export const BOOKS: Book[] = [
  { id: 1, title: "Dune" },
  { id: 2, title: "Kindred" },
  { id: 3, title: "Piranesi" },
  { id: 4, title: "Beloved" },
  { id: 5, title: "Emma" },
  { id: 6, title: "Ulysses" },
  { id: 7, title: "Middlemarch" },
];

// Member 42 has three books out. One of them (Piranesi) was reported lost.
export const LOANS: Loan[] = [
  { id: 1, bookId: 1, memberId: 42 },
  { id: 2, bookId: 2, memberId: 42 },
  { id: 3, bookId: 3, memberId: 42, lostAt: "2026-11-02" },
];

export function openLibrary(options: { history?: number } = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
    CREATE TABLE loans (
      id          INTEGER PRIMARY KEY,
      book_id     INTEGER NOT NULL REFERENCES books (id),
      member_id   INTEGER NOT NULL,
      returned_at TEXT,
      lost_at     TEXT
    );
  `);
  const addBook = db.prepare("INSERT INTO books (id, title) VALUES (?, ?)");
  for (const b of BOOKS) addBook.run(b.id, b.title);

  const addLoan = db.prepare(
    "INSERT INTO loans (book_id, member_id, returned_at, lost_at) VALUES (?, ?, ?, ?)",
  );
  // Optional: years of returned loans by other members (for the findAll and report demos).
  for (let i = 0; i < (options.history ?? 0); i++) {
    const x = ((i * 7919) % 10007) / 10007;
    const bookId = [3, 6, 1, 7, 2, 5, 4][Math.floor(7 * x * x)];
    addLoan.run(bookId, 100 + (i % 500), "2026-01-15", null);
  }
  for (const l of LOANS) {
    addLoan.run(l.bookId, l.memberId, l.returnedAt ?? null, l.lostAt ?? null);
  }
  return db;
}
