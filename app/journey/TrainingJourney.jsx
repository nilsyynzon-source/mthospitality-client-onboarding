import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./journey.css";
import { JourneyStage } from "./JourneyStage.jsx";
import { JourneyNavigation } from "./JourneyNavigation.jsx";
import { JourneyProgress } from "./JourneyProgress.jsx";
import { MobileStageControls } from "./MobileStageControls.jsx";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js";
import { useStageKeyboardNav } from "../hooks/useStageKeyboardNav.js";
import { validateStages } from "./stageShape.js";

const SWIPE_THRESHOLD = 48;

function useIsMobile(breakpoint = 780) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= breakpoint,
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [breakpoint]);
  return isMobile;
}

/**
 * @param {{
 *   stages: import('./stageShape.js').Stage[],
 *   overallPct?: number,
 *   banner?: import('react').ReactNode,
 *   panel?: { toggleLabel: string, title: string, content: import('react').ReactNode },
 *   initialIndex?: number,
 * }} props
 */
export function TrainingJourney({ stages, overallPct, banner, panel, initialIndex = 0 }) {
  validateStages(stages);

  const [[currentIndex, direction], setState] = useState([initialIndex, 0]);
  const [panelOpen, setPanelOpen] = useState(false);
  const reduce = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const headingRef = useRef(null);
  const viewportRef = useRef(null);
  const touchStart = useRef(null);

  const total = stages.length;
  const stage = stages[currentIndex];

  const goTo = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(total - 1, index));
      setState(([prev]) => (clamped === prev ? [prev, 0] : [clamped, clamped > prev ? 1 : -1]));
    },
    [total],
  );
  const goNext = useCallback(() => goTo(currentIndex + 1), [goTo, currentIndex]);
  const goPrev = useCallback(() => goTo(currentIndex - 1), [goTo, currentIndex]);
  const goFirst = useCallback(() => goTo(0), [goTo]);
  const goLast = useCallback(() => goTo(total - 1), [goTo, total]);

  useStageKeyboardNav({ onNext: goNext, onPrev: goPrev, onFirst: goFirst, onLast: goLast });

  useEffect(() => {
    headingRef.current?.focus();
  }, [currentIndex]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    // Always horizontal: the stage content always slides left/right (per
    // the motion spec), regardless of whether the nav trail itself is drawn
    // horizontally (desktop) or vertically (mobile) — swipe direction
    // follows what the user sees moving, not the trail's layout.
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const announce = `Stage ${currentIndex + 1} of ${total}: ${stage.title}`;

  return (
    <div className="journey-root">
      {banner}

      <header className="journey-header">
        <JourneyProgress currentIndex={currentIndex} total={total} overallPct={overallPct} announce={announce} />
      </header>

      {!isMobile && (
        <JourneyNavigation
          stages={stages}
          currentIndex={currentIndex}
          onSelect={goTo}
          onPrev={goPrev}
          onNext={goNext}
          vertical={false}
          reduce={reduce}
        />
      )}

      <div
        className="journey-viewport"
        ref={viewportRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <JourneyStage key={stage.id} stage={stage} direction={direction} reduce={reduce} headingRef={headingRef} />
        </AnimatePresence>
      </div>

      {isMobile && (
        <JourneyNavigation
          stages={stages}
          currentIndex={currentIndex}
          onSelect={goTo}
          onPrev={goPrev}
          onNext={goNext}
          vertical
          reduce={reduce}
        />
      )}

      {panel && (
        <AnimatePresence>
          {panelOpen && (
            <motion.div
              className="journey-panel"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ duration: reduce ? 0.1 : 0.35, ease: "easeInOut" }}
              role="dialog"
              aria-label={panel.title}
            >
              <div className="journey-panel-head">
                <h3>{panel.title}</h3>
                <button type="button" onClick={() => setPanelOpen(false)} aria-label="Close">
                  ✕
                </button>
              </div>
              <div className="journey-panel-body">{panel.content}</div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {isMobile ? (
        <MobileStageControls
          currentIndex={currentIndex}
          total={total}
          onPrev={goPrev}
          onNext={goNext}
          panelLabel={panel?.toggleLabel}
          onTogglePanel={() => setPanelOpen((v) => !v)}
        />
      ) : (
        panel && (
          <button type="button" className="journey-panel-fab" onClick={() => setPanelOpen((v) => !v)}>
            {panel.toggleLabel}
          </button>
        )
      )}
    </div>
  );
}
