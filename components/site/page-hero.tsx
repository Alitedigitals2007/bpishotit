import { SafeImage } from "@/components/ui/safe-image";
import type { PageContent } from "@/lib/types";

export function PageHero({ page }: { page: PageContent }) {
  return (
    <section className="page-hero">
      <div className="page-hero__copy">
        <span className="eyebrow">{page.eyebrow || "BPI Shot It"}</span>
        <h1>{page.title}</h1>
        <p>{page.summary}</p>
      </div>
      {page.coverImage ? (
        <div className="page-hero__image">
          <SafeImage
            src={page.coverImage}
            alt={page.coverImageAlt}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 50vw"
          />
          <span>BPI / Visual stories</span>
        </div>
      ) : null}
    </section>
  );
}
