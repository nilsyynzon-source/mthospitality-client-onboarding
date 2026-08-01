import { motion } from "framer-motion";

export function Mountains({ reduce }) {
  return (
    <svg viewBox="0 0 220 150" className="illo" role="presentation" aria-hidden="true">
      <circle cx="172" cy="34" r="14" className="illo-accent" />
      <motion.path
        d="M10 120 L60 55 L92 90 L128 40 L172 120 Z"
        className="illo-stroke illo-fill"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.9, ease: "easeInOut" }}
      />
      <path d="M60 55 L74 78 L48 78 Z" className="illo-snowcap" />
      <path d="M128 40 L140 62 L116 62 Z" className="illo-snowcap" />
      <line x1="6" y1="120" x2="200" y2="120" className="illo-ground" />
    </svg>
  );
}
