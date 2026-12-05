export const server = Bun.serve({
  port: Number(process.env.PORT) || 3000,
  routes: {
    "/health": () => new Response("ok"),
    "/api/hello/:name": (req) => Response.json({ hello: req.params.name }),
  },
  fetch: () => Response.json({ error: "Not found" }, { status: 404 }),
});

console.log(`Listening on http://localhost:${server.port}`);
