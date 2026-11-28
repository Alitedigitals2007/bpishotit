import "server-only";

import { db } from "@/lib/db";
import { settings, pages, galleryFolders, photos } from "@/lib/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { seedContent } from "@/lib/seed";
import type { SiteContent, SiteSettings, PageContent, GalleryFolder, Photo } from "@/lib/types";

function mapSettingsRow(row: typeof settings.$inferSelect): SiteSettings {
  return {
    brandName: row.brandName,
    brandTagline: row.brandTagline,
    location: row.location,
    email: row.email,
    phone: row.phone,
    instagram: row.instagram,
    phones: row.phones ?? [],
    socials: row.socials ?? [],
    contact: row.contact as SiteSettings["contact"],
    announcement: row.announcement ?? "",
    heroEyebrow: row.heroEyebrow,
    heroTitle: row.heroTitle,
    heroSubtitle: row.heroSubtitle,
    heroCtaLabel: row.heroCtaLabel,
    heroSecondaryLabel: row.heroSecondaryLabel,
    heroImage: row.heroImage,
    heroImageAlt: row.heroImageAlt,
    introEyebrow: row.introEyebrow,
    introTitle: row.introTitle,
    introBody: row.introBody,
    servicesEyebrow: row.servicesEyebrow,
    servicesTitle: row.servicesTitle,
    servicesBody: row.servicesBody,
    services: row.services as SiteSettings["services"],
    stats: row.stats as SiteSettings["stats"],
    testimonialQuote: row.testimonialQuote,
    testimonialAuthor: row.testimonialAuthor,
    footerNote: row.footerNote,
  };
}

function mapPageRow(row: typeof pages.$inferSelect): PageContent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    eyebrow: row.eyebrow ?? "",
    summary: row.summary,
    body: row.body,
    coverImage: row.coverImage ?? "",
    coverImageAlt: row.coverImageAlt ?? "",
    seoDescription: row.seoDescription ?? "",
    showInNav: row.showInNav,
    status: row.status as "draft" | "published",
    order: row.order,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapFolderRow(row: typeof galleryFolders.$inferSelect): GalleryFolder {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    coverImage: row.coverImage ?? "",
    coverImageAlt: row.coverImageAlt ?? "",
    status: row.status as "draft" | "published",
    order: row.order,
  };
}

function mapPhotoRow(row: typeof photos.$inferSelect): Photo {
  return {
    id: row.id,
    folderId: row.folderId,
    title: row.title,
    description: row.description ?? "",
    src: row.src,
    alt: row.alt,
    width: row.width,
    height: row.height,
    status: row.status as "draft" | "published",
    featured: row.featured,
    order: row.order,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getContent(): Promise<SiteContent> {
  try {
    const [settingsRow, pagesRows, foldersRows, photosRows] = await Promise.all([
      db.select().from(settings).limit(1),
      db.select().from(pages).orderBy(asc(pages.order)),
      db.select().from(galleryFolders).orderBy(asc(galleryFolders.order)),
      db.select().from(photos).orderBy(asc(photos.order)),
    ]);

    if (settingsRow.length === 0) {
      return seedContent;
    }

    return {
      version: 1,
      updatedAt: settingsRow[0].updatedAt.toISOString(),
      settings: mapSettingsRow(settingsRow[0]),
      pages: pagesRows.map(mapPageRow),
      folders: foldersRows.map(mapFolderRow),
      photos: photosRows.map(mapPhotoRow),
    };
  } catch (error) {
    console.error("Failed to load content from database, falling back to seed:", error);
    return seedContent;
  }
}

function cleanSettings(s: SiteSettings): SiteSettings {
  return {
    ...s,
    phones: (s.phones ?? []).filter((p) => p.value?.trim() || p.label?.trim()),
    socials: (s.socials ?? []).filter((so) => so.url?.trim() || so.label?.trim()),
    contact: {
      ...s.contact,
      projectTypes: (s.contact.projectTypes ?? []).filter((t) => t.trim()),
    },
  };
}

export async function saveContent(content: SiteContent): Promise<SiteContent> {
  // neon-http driver doesn't support transactions, run sequentially
  // Update settings (upsert)
  const existingSettings = await db.select().from(settings).limit(1);
  const s = cleanSettings(content.settings);

  if (existingSettings.length > 0) {
    await db
      .update(settings)
      .set({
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
        updatedAt: new Date(),
      })
      .where(eq(settings.id, existingSettings[0].id));
  } else {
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
  }

  // Pages: delete all and re-insert (simpler for ordering)
  await db.delete(pages);
  if (content.pages.length > 0) {
    await db.insert(pages).values(
      content.pages.map((page) => ({
        id: page.id,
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
      }))
    );
  }

  // Folders: delete all and re-insert
  await db.delete(galleryFolders);
  if (content.folders.length > 0) {
    await db.insert(galleryFolders).values(
      content.folders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        slug: folder.slug,
        description: folder.description,
        coverImage: folder.coverImage,
        coverImageAlt: folder.coverImageAlt,
        status: folder.status,
        order: folder.order,
      }))
    );
  }

  // Photos: delete all and re-insert
  await db.delete(photos);
  if (content.photos.length > 0) {
    await db.insert(photos).values(
      content.photos.map((photo) => ({
        id: photo.id,
        folderId: photo.folderId,
        title: photo.title,
        description: photo.description,
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        status: photo.status,
        featured: photo.featured,
        order: photo.order,
      }))
    );
  }

  return getContent();
}

// Granular updates for better performance
export async function updateSettings(patch: Partial<SiteSettings>) {
  const existing = await db.select().from(settings).limit(1);
  if (existing.length === 0) throw new Error("Settings not found");

  await db
    .update(settings)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(settings.id, existing[0].id));
}

export async function upsertPage(page: PageContent) {
  await db
    .insert(pages)
    .values({
      id: page.id,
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
    })
    .onConflictDoUpdate({
      target: pages.slug,
      set: {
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
        updatedAt: new Date(),
      },
    });
}

export async function deletePage(id: string) {
  await db.delete(pages).where(eq(pages.id, id));
}

export async function upsertFolder(folder: GalleryFolder) {
  await db
    .insert(galleryFolders)
    .values({
      id: folder.id,
      name: folder.name,
      slug: folder.slug,
      description: folder.description,
      coverImage: folder.coverImage,
      coverImageAlt: folder.coverImageAlt,
      status: folder.status,
      order: folder.order,
    })
    .onConflictDoUpdate({
      target: galleryFolders.slug,
      set: {
        name: folder.name,
        description: folder.description,
        coverImage: folder.coverImage,
        coverImageAlt: folder.coverImageAlt,
        status: folder.status,
        order: folder.order,
        updatedAt: new Date(),
      },
    });
}

export async function deleteFolder(id: string) {
  await db.delete(galleryFolders).where(eq(galleryFolders.id, id));
}

export async function upsertPhoto(photo: Photo) {
  await db
    .insert(photos)
    .values({
      id: photo.id,
      folderId: photo.folderId,
      title: photo.title,
      description: photo.description,
      src: photo.src,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      status: photo.status,
      featured: photo.featured,
      order: photo.order,
    })
    .onConflictDoUpdate({
      target: photos.id,
      set: {
        folderId: photo.folderId,
        title: photo.title,
        description: photo.description,
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        status: photo.status,
        featured: photo.featured,
        order: photo.order,
      },
    });
}

export async function deletePhoto(id: string) {
  await db.delete(photos).where(eq(photos.id, id));
}