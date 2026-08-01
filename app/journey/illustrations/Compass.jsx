import { motion } from "framer-motion";

export function Compass({ reduce }) {
  return (
    <svg viewBox="0 0 220 150" className="illo" role="presentation" aria-hidden="true">
      <g transform="translate(110 75)">
        <motion.circle
          r="52"
          className="illo-stroke"
          fill="none"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: "easeInOut" }}
        />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const inner = 44;
          const outer = i % 3 === 0 ? 36 : 40;
          return (
            <line
              key={i}
              x1={Math.cos(angle) * inner}
              y1={Math.sin(angle) * inner}
              x2={Math.cos(angle) * outer}
              y2={Math.sin(angle) * outer}
              className="illo-thin illo-stroke"
            />
          );
        })}
        <motion.g
          initial={reduce ? false : { rotate: -30, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut", delay: reduce ? 0 : 0.2 }}
        >
          <path d="M0 -30 L8 0 L0 30 L-8 0 Z" className="illo-accent-fill" />
        </motion.g>
        <circle r="4" className="illo-fill illo-stroke" />
      </g>
    </svg>
  );
}
