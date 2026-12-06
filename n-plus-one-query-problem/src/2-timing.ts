// Step 2: the same route, timed on SQLite and on Postgres.
// Run: npm run n1:time
import { measure } from "./measure.ts";
import { createApp } from "./1-loop.ts";
import { pgLoans, pgMembers } from "./repositories.ts";
import { sqliteLoans, sqliteMembers } from "./sqlite.ts";

await measure({
  postgres: (db) => createApp(pgLoans(db), pgMembers(db)),
  sqlite: (db) => createApp(sqliteLoans(db), sqliteMembers(db)),
});
