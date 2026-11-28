import type { Metadata } from "next";
import { SiteSettingsEditor } from "@/components/admin/site-settings-editor";
import { getContent } from "@/lib/content-store-db";

export const metadata: Metadata = { title: "Site settings" };

export default async function SiteSettingsPage() {
  const content = await getContent();
  return <SiteSettingsEditor initialContent={content} />;
}
