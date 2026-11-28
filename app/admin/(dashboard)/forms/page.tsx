import type { Metadata } from "next";
import { FormSubmissions } from "@/components/admin/form-submissions";
import { getContent } from "@/lib/content-store-db";

export const metadata: Metadata = { title: "Form submissions" };

export default async function FormsPage() {
  const content = await getContent();
  return <FormSubmissions initialContent={content} />;
}