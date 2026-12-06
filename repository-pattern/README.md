# Repository Pattern in TypeScript, With and Without It

[![Watch: Repository Pattern in TypeScript, With and Without It](https://img.youtube.com/vi/TTfCYTVJ734/maxresdefault.jpg)](https://youtu.be/TTfCYTVJ734)

▶ **[Watch the video on YouTube](https://youtu.be/TTfCYTVJ734)** (12 minutes)

A repository earns its place where your code depends on rules about the data: a member can have at most three books out, and a lost book no longer counts.
Where a route only reads or saves a row, or runs a report, a repository just passes one query through, so keep that code in plain SQL.

## The rule of thumb

- The route depends on rules about the data → a repository, named after the route's questions (`findBook`, `isOnLoan`, `activeLoans`, `add`), not after CRUD.
- The only problem is a duplicated query → one query function is enough.
- A plain read of one row → SQL in the route.
- A report (joins, grouping, sorting) → a query function.
- Two implementations of one repository (SQLite and in-memory) → run the same tests against both.

## The code, step by step

Running example: a library app (Express 5 + SQLite through Node's built-in `node:sqlite`). Member 42 has three books out, and one of them was reported lost. Each step links to its place in the video.

| Step | In the video | File | Run |
|---|---|---|---|
| 1. The bug: two routes, two copies of the "active loans" query, two answers | [0:00](https://youtu.be/TTfCYTVJ734?t=0) | `src/1-sql-in-route.ts` | `npm run repo:bug` |
| 2. The obvious fix: one query function | [3:42](https://youtu.be/TTfCYTVJ734?t=222) | `src/2-query-function.ts` | `npm run repo:fix` |
| 3. The textbook generic repository: `findAll()` reads 20,003 rows to count 2 | [5:09](https://youtu.be/TTfCYTVJ734?t=309) | `src/3-generic-repository.ts` | `npm run repo:generic` |
| 4. A repository shaped by the route's questions, and its SQLite version | [6:37](https://youtu.be/TTfCYTVJ734?t=397) | `src/4-loan-repository.ts` | — |
| 5. The route takes the repository as a parameter | [7:34](https://youtu.be/TTfCYTVJ734?t=454) | `src/5-checkout-route.ts` | `npm run repo:route` |
| 6. A second repository in memory, and one test suite for both | [8:08](https://youtu.be/TTfCYTVJ734?t=488) | `src/7-memory-loans-fixed.ts`, `test/loan-repository.test.ts` | `npm run repo:memory`, `npm test` |
| 7. A route with no rules, without and with a repository | [9:20](https://youtu.be/TTfCYTVJ734?t=560) | `src/8-crud.ts` | `npm run repo:crud` |
| 8. A report belongs in a query function | [9:53](https://youtu.be/TTfCYTVJ734?t=593) | `src/9-report.ts` | `npm run repo:report` |

Shared setup: `src/db.ts` (schema and seed data) and `src/http.ts` (a tiny helper that sends one request to the app).

### Extras (not shown in the video)

- `broken/6-missing-method.ts`: a repository that forgets `activeLoans` doesn't compile (`npm run repo:missing`).
- `src/6-memory-loans.ts` and `broken/contract-bug.test.ts`: the in-memory version without the lost-book check. The same checkout gets a different answer (`npm run repo:twist`), and the shared test suite catches it (`npm run repo:contract-bug`).

## Notes

- Needs Node 22.13 or later, for the built-in `node:sqlite` module (unflagged from 22.13).
- The examples keep the code short for the video. A real route would validate `req.body`, and a real database would generate the in-memory IDs.

## Next

**The N+1 Query Problem** (coming next): list every loan with its member through this same repository, and count the queries it sends to the database.
