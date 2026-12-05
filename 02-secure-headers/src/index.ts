type Bookmark = {
  id: string;
  title: string;
  url: string;
  description: string;
};

import { z } from "zod";

const NewBookmark = z.object({
  url: z.url({ protocol: /^https?$/ }).max(2048),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000),
});

const bookmarksPath = new URL("./bookmarks.json", import.meta.url).pathname;

const readBookmarks = async (): Promise<Bookmark[]> => {
  const file = Bun.file(bookmarksPath);

  if (!file.exists()) return [];

  return file.json();
};

const saveBookmarks = async (bookmarks: Bookmark[]): Promise<void> => {
  await Bun.write(bookmarksPath, JSON.stringify(bookmarks, null, 2));
};

export const server = Bun.serve({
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
