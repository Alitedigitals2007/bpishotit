"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { SafeImage } from "@/components/ui/safe-image";
import type { SiteSettings } from "@/lib/types";

export function Hero({ settings }: { settings: SiteSettings }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const words = settings.heroTitle.split(" ");

  return (
    <section className="hero" ref={sectionRef}>
      <div className="hero__grain" />
      <div className="hero__copy">
        <motion.div
          className="hero__eyebrow"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.7 }}
        >
          <span className="status-dot" />
          {settings.heroEyebrow}
        </motion.div>

        <h1 className="hero__title">
          {words.map((word, index) => (
            <span className="hero__word" key={`${word}-${index}`}>
              <motion.span
                initial={reduceMotion ? false : { y: "110%", rotate: 2 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{
                  delay: 0.22 + index * 0.075,
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          className="hero__bottom"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.8 }}
        >
          <p>{settings.heroSubtitle}</p>
          <div className="hero__actions">
            <Link className="button button--dark" href="/gallery">
              {settings.heroCtaLabel}
              <ArrowUpRight size={17} />
            </Link>
            <Link className="text-link" href="/contact">
              {settings.heroSecondaryLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="hero__visual"
        initial={reduceMotion ? false : { clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ delay: 0.12, duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.div className="hero__image-wrap" style={reduceMotion ? undefined : { y: imageY }}>
          <SafeImage
            className="hero__image"
            src={settings.heroImage}
            alt={settings.heroImageAlt}
            fill
            priority
            sizes="(max-width: 800px) 100vw, 48vw"
          />
        </motion.div>
        <div className="hero__image-note">
          <span>01</span>
          <p>Stories, held still.</p>
        </div>
        <div className="hero__seal" aria-hidden="true">
          <span>BPI • VISUAL STORIES • </span>
        </div>
      </motion.div>

      <motion.div
        className="hero__scroll"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <ArrowDown size={14} />
        <span>Scroll to explore</span>
      </motion.div>
    </section>
  );
}
