import { promises as fs } from "fs";
import path from "path";
import { MEDIA_DIR } from "@/lib/admin/store";

export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

/** Serves photos uploaded in the admin (stored under DATA_DIR/media, outside public/). */
export async function GET(_request: Request, { params }: RouteContext<"/media/[...path]">) {
  const parts = (await params).path;
  if (!parts.every((p) => /^[a-z0-9][a-z0-9.-]*$/.test(p) && !p.includes(".."))) {
    return new Response("Not found", { status: 404 });
  }
  const file = path.join(MEDIA_DIR, ...parts);
  const type = TYPES[path.extname(file)];
  if (!type || !file.startsWith(MEDIA_DIR + path.sep)) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        // File names are unique per upload, so they never change.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
