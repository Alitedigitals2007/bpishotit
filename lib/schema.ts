import { z } from "zod";

const statusSchema = z.enum(["draft", "published"]);

const serviceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(600),
  icon: z.enum(["camera", "heart", "sparkles", "briefcase"]),
});

const statSchema = z.object({
  id: z.string().min(1),
  value: z.string().min(1).max(30),
  label: z.string().min(1).max(80),
});

const contactMethodSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80).optional(),
  value: z.string().max(100).optional(),
});

const socialLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80).optional(),
  url: z.string().max(500).optional(),
});

const contactDetailsSchema = z.object({
  eyebrow: z.string().max(180).optional(),
  heading: z.string().max(240).optional(),
  intro: z.string().max(1200).optional(),
  availability: z.string().max(180).optional(),
  responseTime: z.string().max(180).optional(),
  address: z.string().max(240).optional(),
  formEyebrow: z.string().max(180).optional(),
  formHeading: z.string().max(240).optional(),
  formNote: z.string().max(500).optional(),
  projectTypes: z.array(z.string().max(100)).max(20),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().min(1).max(100),
  brandTagline: z.string().min(1).max(160),
  location: z.string().min(1).max(160),
  email: z.string().min(3).max(200),
  phone: z.string().min(1).max(60),
  instagram: z.string().min(1).max(200),
  phones: z.array(contactMethodSchema).max(8),
  socials: z.array(socialLinkSchema).max(12),
  contact: contactDetailsSchema,
  announcement: z.string().max(240),
  heroEyebrow: z.string().min(1).max(180),
  heroTitle: z.string().min(1).max(240),
  heroSubtitle: z.string().min(1).max(600),
  heroCtaLabel: z.string().min(1).max(80),
  heroSecondaryLabel: z.string().min(1).max(80),
  heroImage: z.string().min(1).max(2000),
  heroImageAlt: z.string().min(1).max(300),
  introEyebrow: z.string().min(1).max(180),
  introTitle: z.string().min(1).max(240),
  introBody: z.string().min(1).max(1200),
  servicesEyebrow: z.string().min(1).max(180),
  servicesTitle: z.string().min(1).max(240),
  servicesBody: z.string().min(1).max(1200),
  services: z.array(serviceSchema).max(12),
  stats: z.array(statSchema).max(12),
  testimonialQuote: z.string().min(1).max(1000),
  testimonialAuthor: z.string().min(1).max(200),
  footerNote: z.string().min(1).max(600),
});

export const pageContentSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  title: z.string().min(1).max(180),
  eyebrow: z.string().max(180),
  summary: z.string().min(1).max(800),
  body: z.string().min(1).max(20000),
  coverImage: z.string().max(2000),
  coverImageAlt: z.string().max(300),
  seoDescription: z.string().max(500),
  showInNav: z.boolean(),
  status: statusSchema,
  order: z.number().int().min(0).max(10000),
  updatedAt: z.string(),
});

export const galleryFolderSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  slug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().max(600),
  coverImage: z.string().max(2000),
  coverImageAlt: z.string().max(300),
  status: statusSchema,
  order: z.number().int().min(0).max(10000),
});

export const photoSchema = z.object({
  id: z.string().min(1),
  folderId: z.string().min(1),
  title: z.string().min(1).max(180),
  description: z.string().max(800),
  src: z.string().min(1).max(2000),
  alt: z.string().min(1).max(300),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  status: statusSchema,
  featured: z.boolean(),
  order: z.number().int().min(0).max(10000),
  createdAt: z.string(),
});

export const siteContentSchema = z.object({
  version: z.number().int().min(1),
  updatedAt: z.string(),
  settings: siteSettingsSchema,
  pages: z.array(pageContentSchema).max(100),
  folders: z.array(galleryFolderSchema).max(100),
  photos: z.array(photoSchema).max(5000),
});

export type ValidatedSiteContent = z.infer<typeof siteContentSchema>;
