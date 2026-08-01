import { motion } from "framer-motion";

function Pine({ x, height, delay, reduce }) {
  const w = height * 0.6;
  return (
    <motion.g
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut", delay: reduce ? 0 : delay }}
    >
      <path
        d={`M${x} ${128 - height} L${x + w / 2} ${128 - height * 0.55} L${x + w / 4} ${128 - height * 0.55} L${x + w * 0.72} ${128 - height * 0.15} L${x + w * 0.28} ${128 - height * 0.15} L${x + w * 0.85} ${128} L${x + w * 0.15} ${128} Z`}
        className="illo-stroke illo-fill"
      />
    </motion.g>
  );
}

export function TreeCluster({ reduce }) {
  return (
    <svg viewBox="0 0 220 150" className="illo" role="presentation" aria-hidden="true">
      <line x1="6" y1="128" x2="214" y2="128" className="illo-ground" />
      <Pine x={40} height={60} delay={0} reduce={reduce} />
      <Pine x={95} height={82} delay={0.1} reduce={reduce} />
      <Pine x={150} height={54} delay={0.2} reduce={reduce} />
    </svg>
  );
}
