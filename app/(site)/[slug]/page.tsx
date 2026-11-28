import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { getContent } from "@/lib/content-store-db";
import { getPhoneLinks, getSocialLinks, getTelHref } from "@/lib/contact-links";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const content = await getContent();
  const page = content.pages.find((item) => item.slug === slug && item.status === "published");

  if (!page) return { title: "Page not found" };

  return {
    title: page.title,
    description: page.seoDescription || page.summary,
  };
}

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent();
  const page = content.pages.find((item) => item.slug === slug && item.status === "published");

  if (!page) notFound();

  const paragraphs = page.body.split(/\n\s*\n/).filter(Boolean);
  const isContact = page.slug === "contact";
  const contact = content.settings.contact;
  const phones = getPhoneLinks(content.settings);
  const socials = getSocialLinks(content.settings);

  return (
    <main className="story-page">
      <PageHero page={page} />
      <section className="story-body section-pad">
        <aside>
          <span className="eyebrow">In detail</span>
          <div className="story-body__line" />
          <p>BPI Shot It<br />Visual stories</p>
        </aside>
        <article>
          {paragraphs.map((paragraph, index) => {
            const isHeading = /^[A-Z][A-Z\s&]{3,}$/.test(paragraph.trim());
            if (isHeading) {
              return <h2 key={`${paragraph}-${index}`}>{paragraph}</h2>;
            }
            return <p key={`${paragraph}-${index}`}>{paragraph}</p>;
          })}
        </article>
      </section>

      {isContact ? (
        <section className="contact-section section-pad">
          <div className="contact-section__intro">
            <Reveal>
              <span className="eyebrow">{contact.eyebrow}</span>
              <h2>{contact.heading}</h2>
              <p className="body-copy">{contact.intro}</p>
            </Reveal>

            <Reveal className="contact-methods" delay={0.08}>
              <div className="contact-method">
                <Mail size={17} />
                <span>Email</span>
                <a href={`mailto:${content.settings.email}`}>{content.settings.email}</a>
              </div>
              {phones.map((phone) => (
                <div className="contact-method" key={phone.id}>
                  <Phone size={17} />
                  <span>{phone.label ?? "Phone"}</span>
                  <a href={getTelHref(phone.value ?? "")}>{phone.value ?? ""}</a>
                </div>
              ))}
              <div className="contact-method">
                <MapPin size={17} />
                <span>Based in</span>
                <p>{contact.address ?? ""}</p>
              </div>
              <div className="contact-method">
                <MessageCircle size={17} />
                <span>Availability</span>
                <p>{contact.availability ?? ""}</p>
              </div>
              <div className="contact-method">
                <Clock3 size={17} />
                <span>Response time</span>
                <p>{contact.responseTime ?? ""}</p>
              </div>
            </Reveal>

            <Reveal className="contact-socials" delay={0.12}>
              <span>Follow the work</span>
              <div>
                {socials.map((social) => (
                  <a href={social.url} target="_blank" rel="noreferrer" key={social.id}>
                    {social.label} ↗
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="contact-form-card">
              <ContactForm settings={content.settings} />
            </div>
          </Reveal>
        </section>
      ) : (
        <section className="story-next section-pad">
          <Reveal>
            <span className="eyebrow eyebrow--light">Have a similar story?</span>
            <h2>Let&apos;s make it yours.</h2>
            <Link className="button button--cream" href="/contact">Start a conversation</Link>
          </Reveal>
        </section>
      )}
    </main>
  );
}
