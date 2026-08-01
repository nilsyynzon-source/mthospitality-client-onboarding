import { motion } from "framer-motion";

export function Cabin({ reduce }) {
  return (
    <svg viewBox="0 0 220 150" className="illo" role="presentation" aria-hidden="true">
      <line x1="6" y1="128" x2="214" y2="128" className="illo-ground" />
      <motion.g
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
      >
        <rect x="55" y="76" width="90" height="52" className="illo-stroke illo-fill" />
        <path d="M45 80 L100 40 L155 80 Z" className="illo-stroke illo-fill" />
        <rect x="92" y="98" width="16" height="30" className="illo-stroke" />
        <rect x="66" y="90" width="14" height="14" className="illo-stroke" />
        <rect x="120" y="90" width="14" height="14" className="illo-stroke" />
        <line x1="128" y1="50" x2="128" y2="64" className="illo-stroke" />
      </motion.g>
      <path d="M170 100 Q178 84 170 66" className="illo-stroke illo-thin" fill="none" />
      <path d="M182 108 Q192 90 182 68" className="illo-stroke illo-thin" fill="none" />
    </svg>
  );
}
