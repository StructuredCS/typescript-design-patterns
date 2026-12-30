// Starts a real Postgres server for the demos and tests (from the embedded-postgres
// npm package, so there's nothing to install), creates the tables, and loads the rows.
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { mkdtemp } from "node:fs/promises";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BOOKS, LOANS, MEMBERS, SCHEMA } from "./db.ts";

pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value); // keep dates as "YYYY-MM-DD"

export type Pool = pg.Pool;
export const connect = (port: number) =>
  new pg.Pool({ host: "localhost", port, user: "postgres", password: "library", database: "postgres" });

export async function startPostgres() {
  const port = await freePort();
  const server = new EmbeddedPostgres({
    databaseDir: await mkdtemp(join(tmpdir(), "n1-pg-")),
    port, user: "postgres", password: "library", persistent: false,
    onLog: () => {}, onError: () => {},
  });
  await server.initialise();
  await server.start();
  const db = connect(port);
  await db.query(SCHEMA);
  await db.query("INSERT INTO books SELECT * FROM unnest($1::int[], $2::text[])",
    [BOOKS.map((b) => b.id), BOOKS.map((b) => b.title)]);
  await db.query("INSERT INTO members SELECT * FROM unnest($1::int[], $2::text[], $3::text[])",
    [MEMBERS.map((m) => m.id), MEMBERS.map((m) => m.name), MEMBERS.map((m) => m.email)]);
  await db.query(
    "INSERT INTO loans (id, book_id, member_id, due_on) SELECT * FROM unnest($1::int[], $2::int[], $3::int[], $4::date[])",
    [LOANS.map((l) => l.id), LOANS.map((l) => l.bookId), LOANS.map((l) => l.memberId), LOANS.map((l) => l.dueOn)]);
  return { db, port, stop: async () => { await closePool(db); await server.stop(); } };
}

// pool.end() resolves before its connections have finished closing. Stopping Postgres in
// that gap makes them fail with "terminating connection", so wait until each one is gone.
export async function closePool(pool: Pool) {
  let open = pool.totalCount;
  const closed = new Promise<void>((resolve) => {
    if (open === 0) resolve();
    pool.on("remove", () => { if (--open === 0) resolve(); });
  });
  await pool.end();
  await closed;
}

async function freePort() {
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, resolve));
  const { port } = probe.address() as AddressInfo;
  await new Promise((resolve) => probe.close(resolve));
  return port;
}
