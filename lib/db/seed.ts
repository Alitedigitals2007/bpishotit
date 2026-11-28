import { db } from "@/lib/db";
import { settings, pages, galleryFolders, photos } from "@/lib/db/schema";
import { seedContent } from "@/lib/seed";

const image = (id: string, width = 1800, height = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=88`;

async function main() {
  console.log("Seeding database...");

  // Check if already seeded
  const existingSettings = await db.select().from(settings).limit(1);
  if (existingSettings.length > 0) {
    console.log("Database already seeded, skipping.");
    return;
  }

  // Insert settings
  const s = seedContent.settings;
  await db.insert(settings).values({
    brandName: s.brandName,
    brandTagline: s.brandTagline,
    location: s.location,
    email: s.email,
    phone: s.phone,
    instagram: s.instagram,
    phones: s.phones,
    socials: s.socials,
    contact: s.contact,
    announcement: s.announcement,
    heroEyebrow: s.heroEyebrow,
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    heroCtaLabel: s.heroCtaLabel,
    heroSecondaryLabel: s.heroSecondaryLabel,
    heroImage: s.heroImage,
    heroImageAlt: s.heroImageAlt,
    introEyebrow: s.introEyebrow,
    introTitle: s.introTitle,
    introBody: s.introBody,
    servicesEyebrow: s.servicesEyebrow,
    servicesTitle: s.servicesTitle,
    servicesBody: s.servicesBody,
    services: s.services,
    stats: s.stats,
    testimonialQuote: s.testimonialQuote,
    testimonialAuthor: s.testimonialAuthor,
    footerNote: s.footerNote,
  });
  console.log("✓ Settings inserted");

  // Insert pages
  for (const page of seedContent.pages) {
    await db.insert(pages).values({
      slug: page.slug,
      title: page.title,
      eyebrow: page.eyebrow,
      summary: page.summary,
      body: page.body,
      coverImage: page.coverImage,
      coverImageAlt: page.coverImageAlt,
      seoDescription: page.seoDescription,
      showInNav: page.showInNav,
      status: page.status,
      order: page.order,
    });
  }
  console.log("✓ Pages inserted");

  // Insert folders
  for (const folder of seedContent.folders) {
    await db.insert(galleryFolders).values({
      name: folder.name,
      slug: folder.slug,
      description: folder.description,
      coverImage: folder.coverImage,
      coverImageAlt: folder.coverImageAlt,
      status: folder.status,
      order: folder.order,
    });
  }
  console.log("✓ Folders inserted");

  // Get folder IDs for photos
  const folders = await db.select().from(galleryFolders);
  const folderMap = new Map(folders.map((f) => [f.slug, f.id]));

  // Insert photos
  for (const photo of seedContent.photos) {
    const folderId = folderMap.get(
      seedContent.folders.find((f) => f.id === photo.folderId)?.slug ?? ""
    );
    if (!folderId) continue;

    await db.insert(photos).values({
      folderId,
      title: photo.title,
      description: photo.description,
      src: photo.src,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      status: photo.status,
      featured: photo.featured,
      order: photo.order,
    });
  }
  console.log("✓ Photos inserted");

  console.log("Database seeded successfully!");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});