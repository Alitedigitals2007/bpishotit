import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { storedImages, galleryFolders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function getFolderSlug(folderId: string | null): Promise<string | null> {
  if (!folderId) return null;
  const folder = await db.select({ slug: galleryFolders.slug, name: galleryFolders.name })
    .from(galleryFolders)
    .where(eq(galleryFolders.id, folderId))
    .limit(1);
  return folder[0]?.slug ?? folder[0]?.name ?? null;
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderId = formData.get("folderId") as string | null;
    const isCoverImage = formData.get("isCoverImage") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Choose an image to upload." }, { status: 400 });
    }

    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { ok: false, error: "Upload a JPG, PNG, WebP or AVIF image." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ ok: false, error: "Images must be smaller than 15 MB." }, { status: 413 });
    }

    // Get folder slug for filename
    const folderSlug = await getFolderSlug(folderId);
    const baseName = folderSlug ? slugify(folderSlug) : "image";
    const filename = `${baseName}-${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`;

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    // Store in Neon database
    const imageId = randomUUID();
    await db.insert(storedImages).values({
      id: imageId,
      filename,
      contentType: file.type,
      data: base64,
      size: file.size,
      folderId: folderId || null,
    });

    // If this is a cover image upload, update the folder
    if (isCoverImage && folderId) {
      await db.update(galleryFolders)
        .set({ coverImage: `/api/images/${imageId}`, coverImageAlt: folderSlug || "Folder cover" })
        .where(eq(galleryFolders.id, folderId));
    }

    return NextResponse.json({
      ok: true,
      src: `/api/images/${imageId}`,
      filename: file.name,
      size: file.size,
      type: file.type,
      isCoverImage,
      imageId,
    });
  } catch (error) {
    console.error("Image upload failed.", error);
    return NextResponse.json({ ok: false, error: "The image could not be uploaded." }, { status: 500 });
  }
}