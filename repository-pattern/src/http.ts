// Tiny helper for the demos and tests: start the app on a free port,
// send one JSON request, and return (or print) the status and body.
import type { Express } from "express";
import type { AddressInfo } from "node:net";

export async function request(app: Express, method: string, path: string, body?: object) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    const res = await fetch(`http://localhost:${port}${path}`, {
      method,
      headers: { "content-type": "application/json" },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.text() };
  } finally {
    server.close();
  }
}

export async function show(app: Express, method: string, path: string, body?: object, label = "") {
  const res = await request(app, method, path, body);
  console.log(`${label}${method} ${path} → ${res.status} ${res.body}`);
}
