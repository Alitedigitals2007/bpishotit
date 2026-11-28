"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { PageContent, SiteSettings } from "@/lib/types";

export function SiteHeader({
  settings,
  pages,
}: {
  settings: SiteSettings;
  pages: PageContent[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  const navPages = pages
    .filter((page) => page.showInNav && page.status === "published")
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const closeMenu = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={`site-header ${scrolled || open ? "site-header--solid" : ""}`}>
        <div className="site-header__inner">
          <Link className="brand" href="/" aria-label={`${settings.brandName} home`}>
            <span className="brand__mark">BPI</span>
            <span className="brand__name">{settings.brandName}</span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <Link className={pathname === "/" ? "active" : ""} href="/">
              Home
            </Link>
            <Link className={pathname === "/gallery" ? "active" : ""} href="/gallery">
              Gallery
            </Link>
            {navPages.map((page) => (
              <Link
                className={pathname === `/${page.slug}` ? "active" : ""}
                href={`/${page.slug}`}
                key={page.id}
              >
                {page.title.split(" ").slice(0, 2).join(" ")}
              </Link>
            ))}
          </nav>

          <Link className="header-cta" href="/contact">
            <span>Book a shoot</span>
            <span aria-hidden="true">↗</span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="mobile-menu"
            id="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile navigation">
              <Link href="/" onClick={closeMenu}>Home</Link>
              <Link href="/gallery" onClick={closeMenu}>Gallery</Link>
              {navPages.map((page, index) => (
                <Link href={`/${page.slug}`} onClick={closeMenu} key={page.id}>
                  <span>0{index + 1}</span>
                  {page.title.split(" ").slice(0, 2).join(" ")}
                </Link>
              ))}
            </nav>
            <div className="mobile-menu__footer">
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
              <span>{settings.location}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
