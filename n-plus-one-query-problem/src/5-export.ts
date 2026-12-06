// Step 5: example B, an admin export of every member with their number of loans out.
// Before: one count query per member (1 + N). After: one GROUP BY query.
// Run: npm run n1:export
import express from "express";
import type { Member } from "./db.ts";
import type { Pool } from "./postgres.ts";

// ---- Before: a count per member ----
export interface MemberRepository {
  all(): Promise<Member[]>;
}
export interface LoanRepository {
  countFor(memberId: number): Promise<number>;
}

export function createLoopApp(members: MemberRepository, loans: LoanRepository) {
  const app = express();
  app.get("/members/export", async (req, res) => {
    const rows = [];
    for (const member of await members.all()) {
      const loansOut = await loans.countFor(member.id);
      rows.push({ ...member, loansOut });
    }
    res.json(rows);
  });
  return app;
}

export const pgMembers = (db: Pool): MemberRepository => ({
  all: async () => (await db.query("SELECT id, name, email FROM members ORDER BY id")).rows,
});
export const pgLoans = (db: Pool): LoanRepository => ({
  countFor: async (memberId) => (await db.query(`
    SELECT COUNT(*)::int AS n FROM loans
    WHERE member_id = $1 AND returned_at IS NULL`, [memberId])).rows[0].n,
});

// ---- After: one query that counts for every member ----
export interface ExportRepository {
  membersWithLoanCounts(): Promise<(Member & { loansOut: number })[]>;
}

export function pgExport(db: Pool): ExportRepository {
  return {
    async membersWithLoanCounts() {
      const { rows } = await db.query(`
        SELECT m.id, m.name, m.email, COUNT(l.id)::int AS "loansOut"
        FROM members m
        LEFT JOIN loans l ON l.member_id = m.id AND l.returned_at IS NULL
        GROUP BY m.id
        ORDER BY m.id`);
      return rows;
    },
  };
}

export function createGroupedApp(report: ExportRepository) {
  const app = express();
  app.get("/members/export", async (req, res) => {
    res.json(await report.membersWithLoanCounts());
  });
  return app;
}

if (process.argv[1] === import.meta.filename) {
  const { measure } = await import("./measure.ts");
  console.log("before: one count per member");
  await measure({ postgres: (db) => createLoopApp(pgMembers(db), pgLoans(db)) }, "/members/export");
  console.log("after: one GROUP BY query");
  await measure({ postgres: (db) => createGroupedApp(pgExport(db)) }, "/members/export");
}
