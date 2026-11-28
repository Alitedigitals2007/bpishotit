import type { Metadata } from "next";
import { PagesEditor } from "@/components/admin/pages-editor";
import { getContent } from "@/lib/content-store-db";

export const metadata: Metadata = { title: "Pages editor" };

export default async function PagesPage() {
  const content = await getContent();
  return <PagesEditor initialContent={content} />;
}
