import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { getContent } from "@/lib/content-store-db";

export const metadata: Metadata = { title: "Gallery manager" };

export default async function GalleryPage() {
  const content = await getContent();
  return <GalleryManager initialContent={content} />;
}
