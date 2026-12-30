// Times GET /loans/overdue on three setups and prints how many queries it sent:
// SQLite inside the app's process, Postgres on the same machine, and Postgres
// with one extra millisecond on every round trip (through network.ts).
import type { Express } from "express";
import type { DatabaseSync } from "node:sqlite";
import { countQueries } from "./count.ts";
import { get } from "./http.ts";
import { slowLink } from "./network.ts";
import { closePool, connect, startPostgres, type Pool } from "./postgres.ts";
import { countSqlite, openSqlite } from "./sqlite.ts";

export type Versions = {
  postgres: (db: Pool) => Express;
  sqlite?: (db: DatabaseSync) => Express;
};

export async function measure(app: Versions, path = "/loans/overdue") {
  const { db, port, stop } = await startPostgres();
  const link = await slowLink(port, 1);
  const remote = connect(link.port);

  if (app.sqlite) {
    const sqlite = openSqlite();
    await get(app.sqlite(sqlite), path); // warm up
    await time("SQLite, in process", countSqlite(sqlite), app.sqlite(sqlite), path);
  }
  await get(app.postgres(db), path); // warm up
  await time("Postgres, same machine", countQueries(db), app.postgres(db), path);
  await get(app.postgres(remote), path);
  await time("Postgres, 1 ms away", countQueries(remote), app.postgres(remote), path);

  await closePool(remote);
  link.close();
  await stop();
}

async function time(label: string, counter: { queries: number }, app: Express, path: string) {
  counter.queries = 0;
  const start = performance.now();
  await get(app, path);
  const ms = Math.round(performance.now() - start);
  const n = counter.queries;
  const queries = `${n.toLocaleString("en-US").padStart(5)} ${n === 1 ? "query" : "queries"}`;
  console.log(`${label.padEnd(23)} ${queries.padEnd(13)} ${ms.toLocaleString("en-US").padStart(6)} ms`);
}
