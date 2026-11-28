import type { ContactMethod, SiteSettings, SocialLink } from "@/lib/types";

export function getPhoneLinks(settings: SiteSettings): ContactMethod[] {
  if (settings.phones.length > 0) return settings.phones;

  return settings.phone
    ? [{ id: "phone-fallback", label: "Phone", value: settings.phone }]
    : [];
}

export function getSocialLinks(settings: SiteSettings): SocialLink[] {
  if (settings.socials.length > 0) return settings.socials;

  return settings.instagram
    ? [{ id: "social-fallback", label: "Instagram", url: settings.instagram }]
    : [];
}

export function getTelHref(value: string) {
  return `tel:${value.replace(/[^\d+]/g, "")}`;
}
