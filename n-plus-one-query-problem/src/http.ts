// Tiny helper for the demos and tests: start the app on a free port,
// send one GET request, and return the status and the parsed JSON body.
import type { Express } from "express";
import type { AddressInfo } from "node:net";

export async function get(app: Express, path: string) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    const res = await fetch(`http://localhost:${port}${path}`);
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}
