// The same repositories, written for SQLite (built into Node as node:sqlite).
// SQLite runs inside the app's own process, so every query is a function call.
import { DatabaseSync } from "node:sqlite";
import { BOOKS, LOANS, MEMBERS, SCHEMA, type Loan, type Member } from "./db.ts";

export function openSqlite() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  const insert = (sql: string, rows: unknown[][]) => {
    const stmt = db.prepare(sql);
    for (const row of rows) stmt.run(...(row as any[]));
  };
  insert("INSERT INTO books VALUES (?, ?)", BOOKS.map((b) => [b.id, b.title]));
  insert("INSERT INTO members VALUES (?, ?, ?)", MEMBERS.map((m) => [m.id, m.name, m.email]));
  insert("INSERT INTO loans (id, book_id, member_id, due_on) VALUES (?, ?, ?, ?)",
    LOANS.map((l) => [l.id, l.bookId, l.memberId, l.dueOn]));
  return db;
}

export function countSqlite(db: DatabaseSync) {
  const counter = { queries: 0 };
  const prepare = db.prepare.bind(db);
  db.prepare = (sql: string) => {
    const stmt = prepare(sql);
    for (const method of ["get", "all", "run"] as const) {
      const original = stmt[method].bind(stmt) as (...args: any[]) => any;
      (stmt as any)[method] = (...args: any[]) => { counter.queries++; return original(...args); };
    }
    return stmt;
  };
  return counter;
}

const LOAN_COLUMNS = `l.id, l.book_id AS bookId, l.member_id AS memberId, l.due_on AS dueOn`;
const OVERDUE = `l.returned_at IS NULL AND l.due_on < ? ORDER BY l.due_on, l.id`;

export function sqliteLoans(db: DatabaseSync) {
  return {
    async overdue(today: string) {
      return db.prepare(`SELECT ${LOAN_COLUMNS} FROM loans l WHERE ${OVERDUE}`).all(today) as Loan[];
    },
    async overdueWithMembers(today: string) {
      const rows = db.prepare(`
        SELECT ${LOAN_COLUMNS}, m.name, m.email
        FROM loans l JOIN members m ON m.id = l.member_id WHERE ${OVERDUE}`,
      ).all(today) as (Loan & { name: string; email: string })[];
      return rows.map(({ name, email, ...loan }) =>
        ({ ...loan, member: { id: loan.memberId, name, email } }));
    },
  };
}

export function sqliteMembers(db: DatabaseSync) {
  return {
    async findById(id: number) {
      return db.prepare("SELECT id, name, email FROM members WHERE id = ?").get(id) as Member | undefined;
    },
    async findByIds(ids: number[]) {
      return db.prepare(`SELECT id, name, email FROM members WHERE id IN (${ids.map(() => "?").join(", ")})`)
        .all(...ids) as Member[];
    },
  };
}
