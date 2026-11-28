import { PageFrame } from "@/components/site/page-frame";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { AnalyticsTracker } from "@/components/site/analytics-tracker";
import { getContent } from "@/lib/content-store-db";
import { Suspense } from "react";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();

  return (
    <>
      <Suspense fallback={null}>
        <AnalyticsTracker />
      </Suspense>
      <ScrollProgress />
      <SiteHeader settings={content.settings} pages={content.pages} />
      <PageFrame>{children}</PageFrame>
      <SiteFooter settings={content.settings} pages={content.pages} />
    </>
  );
}
