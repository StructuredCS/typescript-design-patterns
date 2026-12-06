// Counts every query sent through a connection pool.
import type { Pool } from "./postgres.ts";

export function countQueries(db: Pool) {
  const counter = { queries: 0 };
  const query = db.query.bind(db) as (...args: any[]) => any;
  db.query = ((...args: any[]) => {
    counter.queries++;
    return query(...args);
  }) as Pool["query"];
  return counter;
}
