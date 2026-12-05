import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Server } from "bun";

let server: Server;
let base: string;

beforeAll(async () => {
  process.env.PORT = "0"; // let the OS pick a free port
  ({ server } = await import("./index.ts"));
  base = server.url.href.replace(/\/$/, "");
});

afterAll(() => server?.stop(true));

describe("exercise 01", () => {
  test("listens on PORT from the environment", () => {
    expect(server.port).not.toBe(3000);
  });

  test("GET /health returns ok", async () => {
    const res = await fetch(`${base}/health`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("ok");
  });

  test("GET /api/hello/:name returns JSON", async () => {
    const res = await fetch(`${base}/api/hello/ada`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({ hello: "ada" });
  });

  test("unknown paths return a JSON 404", async () => {
    const res = await fetch(`${base}/nope`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });
});
