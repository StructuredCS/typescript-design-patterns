// Runs every demo from the videos and checks it still behaves the way the video shows:
// working examples run cleanly, and broken ones fail with the error shown on screen.
// When a new video adds npm scripts, add a row for each one here.
import { spawnSync } from "node:child_process";

const examples = [
  // [npm script, "runs" or text the failure output must contain]
  ["strategy:bug", "runs"],
  ["strategy:sort", "runs"],
  ["strategy:fixed", "runs"],
  ["strategy:never", "error TS2322"],
  ["strategy:record", "error TS2741"],
  ["strategy:unbound", "TypeError"],
  ["repo:bug", "runs"],
  ["repo:fix", "runs"],
  ["repo:generic", "runs"],
  ["repo:route", "runs"],
  ["repo:twist", "runs"],
  ["repo:memory", "runs"],
  ["repo:crud", "runs"],
  ["repo:report", "runs"],
  ["repo:missing", "error TS2741"],
  ["repo:contract-bug", "3 !== 2"],
  ["n1:loop", "runs"],
  ["n1:time", "runs"],
  ["n1:join", "runs"],
  ["n1:batch", "runs"],
  ["n1:export", "runs"],
  ["n1:parallel", "runs"],
  ["oidc:bug", "runs"],
  ["oidc:flow", "runs"],
  ["oidc:tokens", "runs"],
  ["oidc:fix", "runs"],
  ["oidc:api", "runs"],
  ["stride:attacks", "runs"],
  ["stride:fixed", "runs"],
  ["pages:offset", "runs"],
  ["pages:deep", "runs"],
  ["pages:timestamp", "runs"],
  ["pages:cursor", "runs"],
  ["pages:deep-cursor", "runs"],
  ["pages:inclusive", "runs"],
  // pages:sync is left out on purpose: it walks a million rows twice (about 10 minutes).
];

let failures = 0;
for (const [script, expected] of examples) {
  const run = spawnSync("npm", ["run", "--silent", script], {
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
  const ok = expected === "runs"
    ? run.status === 0
    : run.status !== 0 && output.includes(expected);
  console.log(`${ok ? "ok  " : "FAIL"} ${script}: ${expected === "runs" ? "runs" : `fails with ${expected}`}`);
  if (!ok) {
    failures++;
    console.log(output.trim().replace(/^/gm, "     "));
  }
}
process.exit(failures ? 1 : 0);
