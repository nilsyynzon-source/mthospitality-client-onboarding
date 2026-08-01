import { motion } from "framer-motion";
import { ILLUSTRATIONS } from "./illustrations/index.js";
import { ContentCard } from "./ContentCard.jsx";
import { ExpandableSection } from "./ExpandableSection.jsx";
import { DecisionMatrix } from "./DecisionMatrix.jsx";
import { SystemsGrid } from "./SystemsGrid.jsx";

const slideVariants = {
  enter: (direction) => ({ x: direction >= 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction >= 0 ? -60 : 60, opacity: 0 }),
};
const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

const contentStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const riseIn = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};
const cardsStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

export function JourneyStage({ stage, direction, reduce, headingRef }) {
  const Illustration = ILLUSTRATIONS[stage.illustrationKey] ?? ILLUSTRATIONS.mountains;
  const visibleSections = stage.sections.filter((s) => s.alwaysVisible);
  const hiddenSections = stage.sections.filter((s) => !s.alwaysVisible);

  return (
    <motion.div
      className="journey-stage"
      custom={direction}
      variants={reduce ? fadeVariants : slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: reduce ? 0.15 : 0.55, ease: "easeInOut" }}
    >
      <div className="journey-stage-illustration" aria-hidden="true">
        <Illustration reduce={reduce} />
      </div>

      <motion.div className="journey-stage-content" variants={contentStagger} initial="hidden" animate="show">
        <motion.p className="journey-stage-eyebrow" variants={riseIn}>
          {stage.eyebrow}
        </motion.p>
        <motion.h2 className="journey-stage-title" variants={riseIn} tabIndex={-1} ref={headingRef}>
          {stage.title}
        </motion.h2>
        <motion.p className="journey-stage-description" variants={riseIn}>
          {stage.description}
        </motion.p>

        {visibleSections.length > 0 && (
          <motion.div className="journey-stage-cards" variants={cardsStagger}>
            {visibleSections.map((section) => (
              <ContentCard key={section.key} section={section} />
            ))}
          </motion.div>
        )}

        {stage.decisionMatrix && (
          <motion.div variants={riseIn}>
            <DecisionMatrix matrix={stage.decisionMatrix} />
          </motion.div>
        )}

        {stage.systemsGrid && (
          <motion.div variants={riseIn}>
            <SystemsGrid items={stage.systemsGrid} />
          </motion.div>
        )}

        {hiddenSections.length > 0 && (
          <motion.div className="journey-stage-accordions" variants={riseIn}>
            {hiddenSections.map((section) => (
              <ExpandableSection key={section.key} section={section} />
            ))}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
