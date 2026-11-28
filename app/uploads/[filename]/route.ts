import { readFile, stat } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) {
    return new Response("Not found", { status: 404 });
  }

  const extension = path.extname(filename).toLowerCase();
  const contentType = CONTENT_TYPES[extension];

  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", filename);

  try {
    const [fileStats, bytes] = await Promise.all([stat(filePath), readFile(filePath)]);

    if (!fileStats.isFile()) {
      return new Response("Not found", { status: 404 });
    }

    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileStats.size),
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: `"${fileStats.mtimeMs}-${fileStats.size}"`,
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
