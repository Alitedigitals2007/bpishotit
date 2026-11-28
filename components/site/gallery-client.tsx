"use client";

import { Suspense } from "react";
import { PublicGallery } from "@/components/site/public-gallery";
import type { GalleryFolder, Photo } from "@/lib/types";

export function GalleryClient({ photos, folders }: { photos: Photo[]; folders: GalleryFolder[] }) {
  return (
    <Suspense fallback={<div className="gallery-page"><div className="gallery-toolbar">Loading…</div></div>}>
      <PublicGallery photos={photos} folders={folders} />
    </Suspense>
  );
}