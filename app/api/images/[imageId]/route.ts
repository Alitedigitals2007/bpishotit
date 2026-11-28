import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storedImages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  "jpg": "image/jpeg",
  "jpeg": "image/jpeg",
  "png": "image/png",
  "webp": "image/webp",
  "avif": "image/avif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ imageId: string }> },
) {
  const { imageId } = await params;

  if (!/^[a-f0-9-]{36}$/i.test(imageId)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const result = await db.select()
      .from(storedImages)
      .where(eq(storedImages.id, imageId))
      .limit(1);

    if (result.length === 0) {
      return new Response("Not found", { status: 404 });
    }

    const image = result[0];
    const base64 = image.data;
    const buffer = Buffer.from(base64, "base64");
    const extension = image.filename.split(".").pop()?.toLowerCase() || "";
    const contentType = CONTENT_TYPES[extension] || image.contentType || "application/octet-stream";

    return new Response(buffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: `"${image.id}-${image.size}"`,
      },
    });
  } catch (error) {
    console.error("Image serve failed:", error);
    return new Response("Internal server error", { status: 500 });
  }
}