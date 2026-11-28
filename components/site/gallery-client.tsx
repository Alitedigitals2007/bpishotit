"use client";

import { Suspense } from "react";
import { PublicGallery } from "@/components/site/public-gallery";
import type { GalleryFolder, Photo } from "@/lib/types";

function GallerySkeleton() {
  return (
    <div className="gallery-page">
      <div className="gallery-toolbar">
        <div className="gallery-filters">
          <div className="skeleton-filter" />
          <div className="skeleton-filter" />
          <div className="skeleton-filter" />
          <div className="skeleton-filter" />
        </div>
      </div>
      <div className="photo-grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="photo-card skeleton-card">
            <div className="skeleton-image" />
            <div className="skeleton-caption">
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryClient({ photos, folders }: { photos: Photo[]; folders: GalleryFolder[] }) {
  return (
    <Suspense fallback={<GallerySkeleton />}>
      <PublicGallery photos={photos} folders={folders} />
    </Suspense>
  );
}