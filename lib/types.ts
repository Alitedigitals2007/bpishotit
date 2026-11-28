export type PublishStatus = "draft" | "published";

export type Service = {
  id: string;
  title: string;
  description: string;
  icon: "camera" | "heart" | "sparkles" | "briefcase";
};

export type Stat = {
  id: string;
  value: string;
  label: string;
};

export type ContactMethod = {
  id: string;
  label?: string;
  value?: string;
};

export type SocialLink = {
  id: string;
  label?: string;
  url?: string;
};

export type ContactDetails = {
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
};

export type SiteSettings = {
  brandName: string;
  brandTagline: string;
  location: string;
  email: string;
  phone: string;
  instagram: string;
  phones: ContactMethod[];
  socials: SocialLink[];
  contact: ContactDetails;
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroSecondaryLabel: string;
  heroImage: string;
  heroImageAlt: string;
  introEyebrow: string;
  introTitle: string;
  introBody: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesBody: string;
  services: Service[];
  stats: Stat[];
  testimonialQuote: string;
  testimonialAuthor: string;
  footerNote: string;
};

export type PageContent = {
  id: string;
  slug: string;
  title: string;
  eyebrow: string;
  summary: string;
  body: string;
  coverImage: string;
  coverImageAlt: string;
  seoDescription: string;
  showInNav: boolean;
  status: PublishStatus;
  order: number;
  updatedAt: string;
};

export type GalleryFolder = {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  coverImageAlt: string;
  status: PublishStatus;
  order: number;
};

export type Photo = {
  id: string;
  folderId: string;
  title: string;
  description: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  status: PublishStatus;
  featured: boolean;
  order: number;
  createdAt: string;
};

export type SiteContent = {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  pages: PageContent[];
  folders: GalleryFolder[];
  photos: Photo[];
};
