import { PageFrame } from "@/components/site/page-frame";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getContent } from "@/lib/content-store-db";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();

  return (
    <>
      <ScrollProgress />
      <SiteHeader settings={content.settings} pages={content.pages} />
      <PageFrame>{children}</PageFrame>
      <SiteFooter settings={content.settings} pages={content.pages} />
    </>
  );
}
