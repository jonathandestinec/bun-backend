import { z } from "zod";
import { join } from "node:path";


type Bookmark = {
  id: string;
  title: string;
  url: string;
  description: string;
};

const NewBookmark = z.object({
  url: z.url({ protocol: /^https?$/ }).max(2048),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000),
});

const bookmarksPath = join(import.meta.dir, "data", "bookmarks.json");
console.log("Bookmarks path:", bookmarksPath);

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
      GET: async () => {
        const bookmarks = await readBookmarks();
        return Response.json(bookmarks);
      },
      POST: async (req) => {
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
      },
    },
  },
});

console.log(`Listening on http://localhost:${server.port}`);
