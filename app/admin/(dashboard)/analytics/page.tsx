import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";
import { getContent } from "@/lib/content-store-db";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const content = await getContent();
  return <AnalyticsDashboard initialContent={content} />;
}