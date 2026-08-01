import { motion } from "framer-motion";

// A straight connecting path stretched to fill its track (nodes are evenly
// spaced by JourneyNavigation's flex layout, so a straight line reads as the
// "trail"). The base line is always fully drawn; the gold overlay's
// pathLength animates to the walked fraction.
export function AnimatedTrail({ progress, vertical, reduce }) {
  const d = vertical ? "M4 0 L4 100" : "M0 4 L100 4";
  return (
    <svg
      className="journey-trail"
      viewBox={vertical ? "0 0 8 100" : "0 0 100 8"}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={d} className="journey-trail-base" />
      <motion.path
        d={d}
        className="journey-trail-progress"
        initial={false}
        animate={{ pathLength: progress }}
        transition={{ duration: reduce ? 0 : 0.55, ease: "easeInOut" }}
      />
    </svg>
  );
}
