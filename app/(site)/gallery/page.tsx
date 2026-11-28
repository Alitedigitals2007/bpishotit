import type { Metadata } from "next";
import { GalleryClient } from "@/components/site/gallery-client";
import { getContent } from "@/lib/content-store-db";
import SocialCards from "@/components/ui/card-fan-carousel";
import { Reveal } from "@/components/site/reveal";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore selected weddings, portraits, brand stories and editorial photography by BPI Shot It.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const content = await getContent();
  const folders = content.folders
    .filter((folder) => folder.status === "published")
    .sort((a, b) => a.order - b.order);
  const photos = content.photos
    .filter((photo) => photo.status === "published" && folders.some((folder) => folder.id === photo.folderId))
    .sort((a, b) => a.order - b.order);

  // Featured cards for carousel (first 12 published photos)
  const featuredCards = photos.slice(0, 12).map((photo) => ({
    imgUrl: photo.src,
    alt: photo.alt,
    linkUrl: `/gallery?photo=${photo.id}`,
  }));

  return (
    <main className="gallery-page">
      <section className="gallery-page__header">
        <span className="eyebrow">The archive</span>
        <div>
          <h1>Photographs with<br /><em>something to say.</em></h1>
          <p>
            A collection of celebrations, characters and considered brand stories — made with a light touch and a little patience.
          </p>
        </div>
      </section>

      {featuredCards.length > 0 && (
        <Reveal className="gallery-carousel" delay={0.1}>
          <SocialCards cards={featuredCards} />
        </Reveal>
      )}

      <GalleryClient photos={photos} folders={folders} />
    </main>
  );
}
