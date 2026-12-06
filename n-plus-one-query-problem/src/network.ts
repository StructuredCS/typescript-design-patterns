// A pretend network between the app and Postgres: a small TCP proxy that holds every
// message from the app for `ms` milliseconds before passing it on to the server.
import net from "node:net";

export async function slowLink(postgresPort: number, ms: number) {
  const proxy = net.createServer((app) => {
    const server = net.connect(postgresPort, "localhost");
    app.setNoDelay(true);
    server.setNoDelay(true);
    app.on("data", (message) => after(ms, () => server.write(message)));
    server.pipe(app);
    for (const s of [app, server]) s.on("error", () => {}).on("close", () => { app.destroy(); server.destroy(); });
  });
  await new Promise<void>((resolve) => proxy.listen(0, "localhost", resolve));
  const { port } = proxy.address() as net.AddressInfo;
  return { port, close: () => proxy.close() };
}

// setTimeout can run late by a fraction of a millisecond, which adds up over 1,000 trips,
// so this checks the clock on every turn of the event loop instead.
function after(ms: number, then: () => void) {
  const due = performance.now() + ms;
  const check = () => (performance.now() >= due ? then() : setImmediate(check));
  check();
}
