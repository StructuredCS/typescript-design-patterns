# N+1 Query Problem in TypeScript (Count the Round Trips)

[![Watch: N+1 Query Problem in TypeScript (Count the Round Trips)](https://img.youtube.com/vi/dQlHtahz5aM/maxresdefault.jpg)](https://youtu.be/dQlHtahz5aM)

▶ **[Watch the video on YouTube](https://youtu.be/dQlHtahz5aM)** (12 minutes)

A loop that sends one query per row is only slow when every query is a round trip to a database server and the number of rows grows with your data.
Count round trips, not queries: on SQLite inside your process the same 1,001 queries are nearly free, but on a Postgres server one millisecond away they take over a second, and one JOIN gets the same list in five milliseconds.

## The rule of thumb

- Every query is a round trip to a server **and** N grows with your data → fix it.
- The rows are in one database → one query with a `JOIN` (or `GROUP BY` for counts), behind a repository method named after the question (`overdueWithMembers`, `membersWithLoanCounts`).
- The rows live somewhere you can't join to (another service, another database) → a batch: fetch all the IDs in one query (`WHERE id = ANY($1)`) and attach them with a `Map`.
- The database runs in your process (SQLite), or N can't grow past a handful → leaving the loop is fine.
- Whichever fix you pick, pin the query count in a test.

## The code, step by step

Running example: a library app (Express 5 + a real Postgres 19 server that the `embedded-postgres` npm package starts for you, through `pg`). 1,000 of its loans are overdue. Each step links to its place in the video.

| Step | In the video | File | Run |
|---|---|---|---|
| 1. The loop: one query for the overdue loans, then one per loan (1,001 queries) | [0:00](https://youtu.be/dQlHtahz5aM?t=0) | `src/1-loop.ts`, `src/repositories.ts` | `npm run n1:loop` |
| 2. The tables, the repositories and the query counter | [3:29](https://youtu.be/dQlHtahz5aM?t=209) | `src/schema.sql`, `src/count.ts` | — |
| 3. Timed on SQLite in process, Postgres on the same machine, and Postgres 1 ms away | [5:59](https://youtu.be/dQlHtahz5aM?t=359) | `src/2-timing.ts`, `src/network.ts` | `npm run n1:time` |
| 4. Fix 1: one JOIN behind `overdueWithMembers` | [7:13](https://youtu.be/dQlHtahz5aM?t=433) | `src/3-join.ts` | `npm run n1:join` |
| 5. Fix 2: a batch with `findByIds`, when you can't join | [8:17](https://youtu.be/dQlHtahz5aM?t=497) | `src/4-batch.ts` | `npm run n1:batch` |
| 6. Pin the query count in a test | [8:45](https://youtu.be/dQlHtahz5aM?t=525) | `test/overdue.test.ts` | `npm test` |
| 7. Example B: an export with one count per member (401 queries), fixed with one `GROUP BY` | [10:04](https://youtu.be/dQlHtahz5aM?t=604) | `src/5-export.ts` | `npm run n1:export` |

Shared setup: `src/db.ts` (row types and seed rows), `src/postgres.ts` (starts Postgres and loads the rows), `src/sqlite.ts` (the same repositories for SQLite), `src/measure.ts` (times a route on the three setups) and `src/http.ts` (sends one request to the app).

### Extras (not shown in the video)

- `src/6-parallel.ts`: "just use `Promise.all`" (`npm run n1:parallel`). The lookups run in parallel over the pool's 10 connections (node-postgres's default), so on Postgres 1 ms away the route took about 115 ms instead of about 1,070 ms on the machine used for the video. It still sends 1,001 queries, and it holds every pool connection while it runs; the JOIN takes about 5 ms with 1 query.

## Notes

- **Your timings will differ; the query counts won't.** The numbers in the video come from one machine (a Linux VM on a Mac). `npm run n1:time` prints your own.
- **The 1 ms "network" is a proxy** (`src/network.ts`) that holds every message from the app for 1 ms before passing it to Postgres. AWS describes round trips inside one availability zone as generally under a millisecond and between zones as single-digit milliseconds; across regions it's far more.
- `embedded-postgres` downloads a Postgres build for your platform (about 60 MB) on `npm install`. The demos start it on a free port and delete its data when they finish.
- The SQLite comparison rows use Node's built-in `node:sqlite`, which works without a flag from Node 22.13 (and 23.4).
- The batch uses `WHERE id = ANY($1)` with one array parameter. Building `IN (?, ?, …)` instead runs into parameter limits on long lists (SQLite's default is 32,766).

## Next

**OAuth 2.0 vs OpenID Connect: What Happens at Login?** (coming next).
