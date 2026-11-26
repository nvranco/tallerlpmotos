"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Aparición suave de cada hito del historial; se respeta "reducir movimiento". */
export function Reveal({ children, index }: { children: ReactNode; index: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className="relative pb-10 pl-8 last:pb-0"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.li>
  );
}
