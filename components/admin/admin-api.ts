import type { SiteContent } from "@/lib/types";

export async function sendContent(content: SiteContent) {
  const response = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  const data = await response.json().catch(() => ({ ok: false }));

  if (!response.ok) {
    throw new Error(data.error || "Unable to save changes.");
  }

  return data.content as SiteContent;
}

export async function uploadImage(file: File, folderId?: string) {
  const formData = new FormData();
  formData.append("file", file);
  if (folderId) formData.append("folderId", folderId);

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
  const data = await response.json().catch(() => ({ ok: false }));

  if (!response.ok) {
    throw new Error(data.error || "Unable to upload image.");
  }

  return data as { ok: boolean; src: string; filename: string };
}

export async function uploadCoverImage(file: File, folderId: string) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folderId", folderId);
  formData.append("isCoverImage", "true");

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
  const data = await response.json().catch(() => ({ ok: false }));

  if (!response.ok) {
    throw new Error(data.error || "Unable to upload cover image.");
  }

  return data as { ok: boolean; src: string; filename: string };
}

export function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({ width: image.naturalWidth || 1600, height: image.naturalHeight || 2000 });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve({ width: 1600, height: 2000 });
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
