import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  boolean,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const settings = pgTable("settings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  brandName: varchar("brand_name", { length: 100 }).notNull(),
  brandTagline: varchar("brand_tagline", { length: 160 }).notNull(),
  location: varchar("location", { length: 160 }).notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 60 }).notNull(),
  instagram: varchar("instagram", { length: 200 }).notNull(),
  phones: jsonb("phones").$type<Array<{ id: string; label?: string; value?: string }>>().notNull().default([]),
  socials: jsonb("socials").$type<Array<{ id: string; label?: string; url?: string }>>().notNull().default([]),
  contact: jsonb("contact").$type<{
    eyebrow?: string;
    heading?: string;
    intro?: string;
    availability?: string;
    responseTime?: string;
    address?: string;
    formEyebrow?: string;
    formHeading?: string;
    formNote?: string;
    projectTypes: string[];
  }>().notNull(),
  announcement: varchar("announcement", { length: 240 }),
  heroEyebrow: varchar("hero_eyebrow", { length: 180 }).notNull(),
  heroTitle: varchar("hero_title", { length: 240 }).notNull(),
  heroSubtitle: varchar("hero_subtitle", { length: 600 }).notNull(),
  heroCtaLabel: varchar("hero_cta_label", { length: 80 }).notNull(),
  heroSecondaryLabel: varchar("hero_secondary_label", { length: 80 }).notNull(),
  heroImage: varchar("hero_image", { length: 2000 }).notNull(),
  heroImageAlt: varchar("hero_image_alt", { length: 300 }).notNull(),
  introEyebrow: varchar("intro_eyebrow", { length: 180 }).notNull(),
  introTitle: varchar("intro_title", { length: 240 }).notNull(),
  introBody: varchar("intro_body", { length: 1200 }).notNull(),
  servicesEyebrow: varchar("services_eyebrow", { length: 180 }).notNull(),
  servicesTitle: varchar("services_title", { length: 240 }).notNull(),
  servicesBody: varchar("services_body", { length: 1200 }).notNull(),
  services: jsonb("services").$type<Array<{
    id: string;
    title: string;
    description: string;
    icon: "camera" | "heart" | "sparkles" | "briefcase";
  }>>().notNull().default([]),
  stats: jsonb("stats").$type<Array<{ id: string; value: string; label: string }>>().notNull().default([]),
  testimonialQuote: varchar("testimonial_quote", { length: 1000 }).notNull(),
  testimonialAuthor: varchar("testimonial_author", { length: 200 }).notNull(),
  footerNote: varchar("footer_note", { length: 600 }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    slug: varchar("slug", { length: 80 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    eyebrow: varchar("eyebrow", { length: 180 }),
    summary: varchar("summary", { length: 800 }).notNull(),
    body: text("body").notNull(),
    coverImage: varchar("cover_image", { length: 2000 }),
    coverImageAlt: varchar("cover_image_alt", { length: 300 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    showInNav: boolean("show_in_nav").default(false).notNull(),
    status: varchar("status", { length: 10 }).notNull().default("draft"),
    order: integer("order").default(0).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("pages_slug_idx").on(table.slug),
    statusIdx: index("pages_status_idx").on(table.status),
  })
);

export const galleryFolders = pgTable(
  "gallery_folders",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull(),
    description: varchar("description", { length: 600 }),
    coverImage: varchar("cover_image", { length: 2000 }),
    coverImageAlt: varchar("cover_image_alt", { length: 300 }),
    status: varchar("status", { length: 10 }).notNull().default("draft"),
    order: integer("order").default(0).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("gallery_folders_slug_idx").on(table.slug),
    statusIdx: index("gallery_folders_status_idx").on(table.status),
  })
);

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    folderId: uuid("folder_id")
      .notNull()
      .references(() => galleryFolders.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 180 }).notNull(),
    description: varchar("description", { length: 800 }),
    src: varchar("src", { length: 2000 }).notNull(),
    alt: varchar("alt", { length: 300 }).notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    status: varchar("status", { length: 10 }).notNull().default("draft"),
    featured: boolean("featured").default(false).notNull(),
    order: integer("order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    folderIdx: index("photos_folder_idx").on(table.folderId),
    statusIdx: index("photos_status_idx").on(table.status),
    featuredIdx: index("photos_featured_idx").on(table.featured),
  })
);

export const formSubmissions = pgTable(
  "form_submissions",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 180 }).notNull(),
    email: varchar("email", { length: 200 }).notNull(),
    projectType: varchar("project_type", { length: 180 }).notNull(),
    preferredDate: varchar("preferred_date", { length: 60 }),
    message: text("message").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index("form_submissions_status_idx").on(table.status),
    createdAtIdx: index("form_submissions_created_idx").on(table.createdAt),
  })
);

export const pageViews = pgTable(
  "page_views",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    path: varchar("path", { length: 500 }).notNull(),
    referrer: varchar("referrer", { length: 1000 }),
    userAgent: varchar("user_agent", { length: 500 }),
    ipHash: varchar("ip_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    pathIdx: index("page_views_path_idx").on(table.path),
    createdAtIdx: index("page_views_created_idx").on(table.createdAt),
  })
);

export const storedImages = pgTable(
  "stored_images",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    filename: varchar("filename", { length: 255 }).notNull(),
    contentType: varchar("content_type", { length: 100 }).notNull(),
    data: text("data").notNull(), // base64 encoded
    size: integer("size").notNull(),
    folderId: uuid("folder_id").references(() => galleryFolders.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    folderIdx: index("stored_images_folder_idx").on(table.folderId),
  })
);

export type Settings = typeof settings.$inferSelect;
export type NewSettings = typeof settings.$inferInsert;
export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;
export type GalleryFolder = typeof galleryFolders.$inferSelect;
export type NewGalleryFolder = typeof galleryFolders.$inferInsert;
export type Photo = typeof photos.$inferSelect;
export type NewPhoto = typeof photos.$inferInsert;
export type FormSubmission = typeof formSubmissions.$inferSelect;
export type NewFormSubmission = typeof formSubmissions.$inferInsert;
export type PageView = typeof pageViews.$inferSelect;
export type NewPageView = typeof pageViews.$inferInsert;
export type StoredImage = typeof storedImages.$inferSelect;
export type NewStoredImage = typeof storedImages.$inferInsert;