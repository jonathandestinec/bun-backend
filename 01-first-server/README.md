# Exercise 01: Your first Bun server (guide §2)

## Concepts
- `bun init` scaffolds a project; `bun index.ts` runs TypeScript directly, no build step.
- `Bun.serve({ routes, fetch })`: `routes` maps paths to a `Response` or a handler.
  Path params like `/:name` show up on `req.params`. `fetch` is the fallback for
  anything no route matched.
- `--watch` restarts the process on change; `--hot` reloads modules and keeps the server up.

## Task
In this folder, run `bun init` (pick "Blank"), then write `index.ts` so that:

1. The port comes from `process.env.PORT`, defaulting to `3000`.
2. `GET /health` returns the text `ok`.
3. `GET /api/hello/:name` returns JSON `{ "hello": "<name>" }`.
4. Any other path returns status `404` with JSON `{ "error": "Not found" }`.
5. The file exports the server: `export const server = Bun.serve(...)`.

## Check your work
```
bun --hot index.ts      # then open http://localhost:3000/api/hello/you
bun test                # runs index.test.ts against your server
```

Stretch: add a `.env` file with `PORT=4000` and confirm Bun picks it up with no extra code.
