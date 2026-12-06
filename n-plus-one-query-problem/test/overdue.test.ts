// Every version of a route returns the same rows; only the number of queries differs,
// and these tests pin it. They run against a real Postgres server (see src/postgres.ts).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { Express } from "express";
import { countQueries } from "../src/count.ts";
import { get } from "../src/http.ts";
import { startPostgres, type Pool } from "../src/postgres.ts";
import { pgLoans, pgMembers } from "../src/repositories.ts";
import * as loop from "../src/1-loop.ts";
import * as join from "../src/3-join.ts";
import * as batch from "../src/4-batch.ts";
import * as exp from "../src/5-export.ts";

let pg: Awaited<ReturnType<typeof startPostgres>>;
before(async () => { pg = await startPostgres(); });
after(async () => { await pg.stop(); });

async function run(make: (db: Pool) => Express, path = "/loans/overdue") {
  const counter = countQueries(pg.db);
  const { body } = await get(make(pg.db), path);
  return { body, queries: counter.queries };
}
const theLoop = (db: Pool) => loop.createApp(pgLoans(db), pgMembers(db));

test("the loop sends one query per overdue loan, plus one", async () => {
  const { body, queries } = await run(theLoop);
  assert.equal(body.length, 1000);
  assert.equal(queries, 1001);
});

test("overdue loans with their members: one query", async () => {
  const { queries } = await run((db) => join.createApp(join.pgLoans(db)));
  assert.equal(queries, 1);
});

test("the batch version: two queries", async () => {
  const { queries } = await run((db) => batch.createApp(pgLoans(db), batch.pgMembers(db)));
  assert.equal(queries, 2);
});

test("all three versions return the same list", async () => {
  const a = await run(theLoop);
  const b = await run((db) => join.createApp(join.pgLoans(db)));
  const c = await run((db) => batch.createApp(pgLoans(db), batch.pgMembers(db)));
  assert.deepEqual(b.body, a.body);
  assert.deepEqual(c.body, a.body);
});

test("the export: 401 queries before, 1 after, same rows", async () => {
  const before = await run((db) => exp.createLoopApp(exp.pgMembers(db), exp.pgLoans(db)), "/members/export");
  const grouped = await run((db) => exp.createGroupedApp(exp.pgExport(db)), "/members/export");
  assert.equal(before.queries, 401);
  assert.equal(grouped.queries, 1);
  assert.deepEqual(grouped.body, before.body);
});
