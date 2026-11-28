import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPhoneLinks, getSocialLinks, getTelHref } from "@/lib/contact-links";
import type { PageContent, SiteSettings } from "@/lib/types";

export function SiteFooter({
  settings,
  pages,
}: {
  settings: SiteSettings;
  pages: PageContent[];
}) {
  const phones = getPhoneLinks(settings);
  const socials = getSocialLinks(settings);

  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div>
          <span className="eyebrow eyebrow--light">Have a story in mind?</span>
          <h2>Let&apos;s make something<br />you can feel.</h2>
        </div>
        <Link className="circle-link circle-link--light" href="/contact" aria-label="Start a project">
          <ArrowUpRight size={28} />
        </Link>
      </div>
      <div className="site-footer__rule" />
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <span className="brand__mark brand__mark--footer">BPI</span>
          <p>{settings.footerNote}</p>
        </div>
        <div>
          <span className="footer-label">Explore</span>
          <Link href="/">Home</Link>
          <Link href="/gallery">Gallery</Link>
          {pages
            .filter((page) => page.status === "published")
            .map((page) => (
              <Link href={`/${page.slug}`} key={page.id}>
                {page.title.split(" ").slice(0, 2).join(" ")}
              </Link>
            ))}
        </div>
        <div>
          <span className="footer-label">Find us</span>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
          {phones.map((phone) => (
            <a href={getTelHref(phone.value ?? "")} key={phone.id}>
              {phone.label ?? "Phone"}: {phone.value ?? ""}
            </a>
          ))}
          <div className="footer-socials">
            {socials.map((social) => (
              <a href={social.url ?? "#"} target="_blank" rel="noreferrer" key={social.id}>
                {social.label ?? "Social"} ↗
              </a>
            ))}
          </div>
        </div>
        <div>
          <span className="footer-label">Based in</span>
          <p>{settings.location}</p>
          <p className="footer-availability">{settings.contact.availability}</p>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} {settings.brandName}</span>
        <span>Made slowly, with intention.</span>
      </div>
    </footer>
  );
}
