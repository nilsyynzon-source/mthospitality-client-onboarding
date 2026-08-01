import { motion } from "framer-motion";

export function Pin({ reduce }) {
  return (
    <svg viewBox="0 0 220 150" className="illo" role="presentation" aria-hidden="true">
      <ellipse cx="110" cy="130" rx="26" ry="6" className="illo-ground-fill" />
      <motion.path
        d="M110 30 C138 30 158 52 158 78 C158 108 122 128 110 138 C98 128 62 108 62 78 C62 52 82 30 110 30 Z"
        className="illo-stroke illo-accent-fill"
        initial={reduce ? false : { scale: 0.6, opacity: 0, y: -14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
        style={{ transformOrigin: "110px 138px" }}
      />
      <circle cx="110" cy="76" r="16" className="illo-fill illo-stroke" />
    </svg>
  );
}
