import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Heart,
  Sparkles,
} from "lucide-react";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { Reveal } from "@/components/site/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { getContent } from "@/lib/content-store-db";
import type { Service } from "@/lib/types";

const serviceIcons = {
  camera: Camera,
  heart: Heart,
  sparkles: Sparkles,
  briefcase: BriefcaseBusiness,
};

export default async function HomePage() {
  const content = await getContent();
  const { settings } = content;
  const publishedPhotos = content.photos
    .filter((photo) => photo.status === "published")
    .sort((a, b) => a.order - b.order);
  const featured = publishedPhotos.filter((photo) => photo.featured).slice(0, 4);
  const supportingPhotos = publishedPhotos.filter((photo) => !photo.featured).slice(0, 2);

  return (
    <main>
      <Hero settings={settings} />

      <Marquee
        items={["Weddings", "Portraits", "Brand stories", "Editorial", "Visual stories"]}
      />

      <section className="intro section-pad">
        <div className="intro__copy">
          <Reveal>
            <span className="eyebrow">{settings.introEyebrow}</span>
            <h2>{settings.introTitle}</h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="body-copy">{settings.introBody}</p>
            <Link className="text-link text-link--arrow" href="/story">
              More about our approach <ArrowRight size={17} />
            </Link>
          </Reveal>
        </div>
        <div className="intro__collage">
          <Reveal className="intro__image intro__image--large">
            <SafeImage
              src={publishedPhotos[0]?.src ?? settings.heroImage}
              alt={publishedPhotos[0]?.alt ?? settings.heroImageAlt}
              fill
              sizes="(max-width: 800px) 80vw, 36vw"
            />
          </Reveal>
          <Reveal className="intro__image intro__image--small" delay={0.16}>
            <SafeImage
              src={supportingPhotos[0]?.src ?? publishedPhotos[1]?.src ?? settings.heroImage}
              alt={supportingPhotos[0]?.alt ?? "Photography by BPI Shot It"}
              fill
              sizes="(max-width: 800px) 55vw, 20vw"
            />
          </Reveal>
          <span className="intro__stamp" aria-hidden="true">Since<br />2018</span>
        </div>
      </section>

      <section className="featured section-pad section-pad--topless">
        <div className="section-heading">
          <Reveal>
            <span className="eyebrow">Selected work</span>
            <h2>Recent stories</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link className="circle-link" href="/gallery" aria-label="View the full gallery">
              <ArrowUpRight size={25} />
            </Link>
          </Reveal>
        </div>

        <div className="featured-grid">
          {featured.map((photo, index) => (
            <Reveal className={`featured-card featured-card--${index + 1}`} delay={index * 0.08} key={photo.id}>
              <Link href="/gallery">
                <span className="featured-card__image">
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 700px) 100vw, 50vw"
                  />
                </span>
                <span className="featured-card__meta">
                  <span>{photo.title}</span>
                  <small>{content.folders.find((folder) => folder.id === photo.folderId)?.name}</small>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="featured__more">
          <Link className="button button--outline" href="/gallery">
            View all photographs <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="numbers">
        <div className="numbers__inner">
          <Reveal className="numbers__intro">
            <span className="eyebrow eyebrow--light">By the numbers</span>
            <p>Small studio energy.<br />Big story energy.</p>
          </Reveal>
          <div className="numbers__grid">
            {settings.stats.map((stat, index) => (
              <Reveal className="number" delay={index * 0.06} key={stat.id}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="services section-pad">
        <div className="services__heading">
          <Reveal>
            <span className="eyebrow">{settings.servicesEyebrow}</span>
            <h2>{settings.servicesTitle}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="body-copy">{settings.servicesBody}</p>
          </Reveal>
        </div>
        <div className="service-list">
          {settings.services.map((service, index) => {
            const Icon = serviceIcons[service.icon as Service["icon"]];
            return (
              <Reveal className="service-row" delay={index * 0.05} key={service.id}>
                <span className="service-row__number">0{index + 1}</span>
                <Icon size={25} strokeWidth={1.4} />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link href="/contact" aria-label={`Enquire about ${service.title}`}>
                  <ArrowUpRight size={20} />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="testimonial section-pad">
        <Reveal className="testimonial__inner">
          <span className="testimonial__quote-mark">“</span>
          <blockquote>{settings.testimonialQuote}</blockquote>
          <p>{settings.testimonialAuthor}</p>
        </Reveal>
      </section>

      <section className="home-cta">
        <div className="home-cta__image">
          <SafeImage
            src={supportingPhotos[1]?.src ?? publishedPhotos[0]?.src ?? settings.heroImage}
            alt={supportingPhotos[1]?.alt ?? "A BPI Shot It story"}
            fill
            sizes="100vw"
          />
        </div>
        <div className="home-cta__overlay" />
        <Reveal className="home-cta__content">
          <span className="eyebrow eyebrow--light">Your story could be next</span>
          <h2>Let&apos;s make something<br />worth remembering.</h2>
          <Link className="button button--cream" href="/contact">
            Start a project <ArrowUpRight size={17} />
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
