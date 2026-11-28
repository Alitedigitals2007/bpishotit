"use client";

import { motion, useReducedMotion } from "motion/react";

export function Marquee({ items }: { items: string[] }) {
  const reduceMotion = useReducedMotion();
  const repeated = [...items, ...items];

  return (
    <div className="marquee" aria-label={items.join(", ")}>
      <motion.div
        className="marquee__track"
        animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
        transition={reduceMotion ? undefined : { duration: 28, ease: "linear", repeat: Infinity }}
      >
        {repeated.map((item, index) => (
          <span className="marquee__item" key={`${item}-${index}`} aria-hidden={index >= items.length}>
            <span>{item}</span>
            <i>✦</i>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
