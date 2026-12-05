// Step 3: the textbook version most tutorials show. One generic interface,
// one base class, one subclass per table. Run: npm run repo:generic
import type { DatabaseSync } from "node:sqlite";
import { openLibrary } from "./db.ts";

type LoanRow = {
  id: number;
  book_id: number;
  member_id: number;
  returned_at: string | null;
  lost_at: string | null;
};

interface Repository<T> {
  findById(id: number): T | undefined;
  findAll(): T[];
  create(item: Omit<T, "id">): T;
  update(item: T): void;
  delete(id: number): void;
}

abstract class BaseRepository<T extends { id: number }>
  implements Repository<T>
{
  constructor(protected db: DatabaseSync, protected table: string) {}

  findById(id: number) {
    return this.db
      .prepare(`SELECT * FROM ${this.table} WHERE id = ?`)
      .get(id) as T | undefined;
  }
  findAll() {
    return this.db.prepare(`SELECT * FROM ${this.table}`).all() as T[];
  }
  create(item: Omit<T, "id">) {
    const cols = Object.keys(item);
    const { lastInsertRowid } = this.db
      .prepare(`INSERT INTO ${this.table} (${cols}) VALUES (${cols.map(() => "?")})`)
      .run(...(Object.values(item) as (string | number | null)[]));
    return { ...item, id: Number(lastInsertRowid) } as T;
  }
  update(item: T) {
    const { id, ...rest } = item;
    const sets = Object.keys(rest).map((c) => `${c} = ?`);
    this.db
      .prepare(`UPDATE ${this.table} SET ${sets} WHERE id = ?`)
      .run(...(Object.values(rest) as (string | number | null)[]), id);
  }
  delete(id: number) {
    this.db.prepare(`DELETE FROM ${this.table} WHERE id = ?`).run(id);
  }
}

class LoanRepository extends BaseRepository<LoanRow> {
  constructor(db: DatabaseSync) {
    super(db, "loans");
  }
}

// The checkout route needs one number: how many active loans member 42 has.
const loans = new LoanRepository(openLibrary({ history: 20_000 }));
const memberId = 42;

const all = loans.findAll();
const active = all.filter(
  (l) => l.member_id === memberId && !l.returned_at && !l.lost_at,
).length;

console.log(`findAll() loaded ${all.length} loans to count ${active}`);
