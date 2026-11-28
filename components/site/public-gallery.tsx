"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SafeImage } from "@/components/ui/safe-image";
import type { GalleryFolder, Photo } from "@/lib/types";

export function PublicGallery({
  photos,
  folders,
}: {
  photos: Photo[];
  folders: GalleryFolder[];
}) {
  const [activeFolder, setActiveFolder] = useState("all");
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null);
  const reduceMotion = useReducedMotion();

  const visiblePhotos = useMemo(
    () =>
      activeFolder === "all"
        ? photos
        : photos.filter((photo) => photo.folderId === activeFolder),
    [activeFolder, photos],
  );

  const activeIndex = activePhoto
    ? visiblePhotos.findIndex((photo) => photo.id === activePhoto.id)
    : -1;

  const move = (direction: number) => {
    if (activeIndex < 0 || visiblePhotos.length === 0) return;
    const nextIndex = (activeIndex + direction + visiblePhotos.length) % visiblePhotos.length;
    setActivePhoto(visiblePhotos[nextIndex]);
  };

  useEffect(() => {
    if (!activePhoto) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePhoto(null);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  });

  return (
    <>
      <div className="gallery-toolbar">
        <div className="gallery-filters" role="group" aria-label="Filter gallery by category">
          <button
            className={activeFolder === "all" ? "active" : ""}
            type="button"
            onClick={() => setActiveFolder("all")}
          >
            All <sup>{photos.length}</sup>
          </button>
          {folders.map((folder) => {
            const count = photos.filter((photo) => photo.folderId === folder.id).length;
            return (
              <button
                className={activeFolder === folder.id ? "active" : ""}
                type="button"
                onClick={() => setActiveFolder(folder.id)}
                key={folder.id}
              >
                {folder.name} <sup>{count}</sup>
              </button>
            );
          })}
        </div>
        <span className="gallery-count">
          {String(visiblePhotos.length).padStart(2, "0")} photographs
        </span>
      </div>

      <motion.div className="photo-grid" layout>
        <AnimatePresence mode="popLayout">
          {visiblePhotos.map((photo, index) => (
            <motion.figure
              className={`photo-card photo-card--${(index % 5) + 1}`}
              layout
              key={photo.id}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.5, delay: Math.min(index * 0.035, 0.3) }}
            >
              <button type="button" onClick={() => setActivePhoto(photo)} aria-label={`Open ${photo.title}`}>
                <span className="photo-card__image">
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  />
                  <span className="photo-card__expand"><Expand size={16} /></span>
                </span>
                <figcaption>
                  <span>{photo.title}</span>
                  <small>{String(index + 1).padStart(2, "0")}</small>
                </figcaption>
              </button>
            </motion.figure>
          ))}
        </AnimatePresence>
      </motion.div>

      {visiblePhotos.length === 0 ? (
        <div className="empty-public">
          <p>New photographs are coming soon.</p>
        </div>
      ) : null}

      <AnimatePresence>
        {activePhoto ? (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button className="lightbox__close" type="button" onClick={() => setActivePhoto(null)} aria-label="Close">
              <X size={22} />
            </button>
            <button className="lightbox__nav lightbox__nav--prev" type="button" onClick={() => move(-1)} aria-label="Previous photograph">
              <ArrowLeft size={22} />
            </button>
            <motion.div
              className="lightbox__image"
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <SafeImage src={activePhoto.src} alt={activePhoto.alt} fill sizes="90vw" priority />
            </motion.div>
            <button className="lightbox__nav lightbox__nav--next" type="button" onClick={() => move(1)} aria-label="Next photograph">
              <ArrowRight size={22} />
            </button>
            <div className="lightbox__caption">
              <div>
                <span>{folders.find((folder) => folder.id === activePhoto.folderId)?.name}</span>
                <h3>{activePhoto.title}</h3>
              </div>
              <p>{activePhoto.description}</p>
              <span>{String(activeIndex + 1).padStart(2, "0")} / {String(visiblePhotos.length).padStart(2, "0")}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
