import { z } from "zod";
import { join } from "node:path";

type Bookmark = {
  id: string;
  title: string;
  url: string;
  description: string;
};

type Handler = (
  req: Bun.BunRequest,
  server: Bun.Server<unknown>,
) => Response | Promise<Response>;

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .filter(Boolean);

const withHeaders =
  (handler: Handler): Handler =>
  async (req, server) => {
    const res = await handler(req, server);
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("Access-Control-Allow-Methods", "GET, POST");
    res.headers.set("Access-Control-Allow-Headers", "Content-Type");
    const origin = req.headers.get("origin");
    if (origin && ALLOWED_ORIGINS.includes(origin)) {
      res.headers.set("Access-Control-Allow-Origin", origin);
      res.headers.set("Vary", "Origin");
    }
    return res;
  };

const NewBookmark = z.object({
  url: z.url({ protocol: /^https?$/ }).max(2048),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000),
});

const bookmarksPath = join(import.meta.dir, "data", "bookmarks.json");

const readBookmarks = async (): Promise<Bookmark[]> => {
  const file = Bun.file(bookmarksPath);

  if (!(await file.exists())) return [];

  return file.json();
};

const saveBookmarks = async (bookmarks: Bookmark[]): Promise<void> => {
  await Bun.write(bookmarksPath, JSON.stringify(bookmarks, null, 2));
};

export const server = Bun.serve({
  port: Number(process.env.PORT) || 3000,
  routes: {
    "/api/bookmarks": {
      GET: withHeaders(async () => {
        const bookmarks = await readBookmarks();
        return Response.json(bookmarks);
      }),
      POST: withHeaders(async (req) => {
        const body = await req.json().catch(() => undefined);
        const parsed = NewBookmark.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: z.flattenError(parsed.error) },
            { status: 400 },
          );
        }
        const bookmarks = await readBookmarks();
        const newBookmark: Bookmark = {
          id: crypto.randomUUID(),
          ...parsed.data,
        };
        bookmarks.push(newBookmark);
        await saveBookmarks(bookmarks);
        return Response.json(newBookmark, { status: 201 });
      }),

      OPTIONS: withHeaders(
        () =>
          new Response(null, {
            status: 204,
            headers: {
              "Access-Control-Allow-Methods": "GET, POST",
              "Access-Control-Allow-Headers": "Content-Type",
            },
          }),
      ),
    },
  },
});

console.log(`Listening on http://localhost:${server.port}`);
