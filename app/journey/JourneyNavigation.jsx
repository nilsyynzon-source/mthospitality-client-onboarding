import { AnimatedTrail } from "./AnimatedTrail.jsx";
import { StageNode } from "./StageNode.jsx";

export function JourneyNavigation({ stages, currentIndex, onSelect, onPrev, onNext, vertical, reduce }) {
  const progress = stages.length > 1 ? currentIndex / (stages.length - 1) : 0;
  return (
    <nav className={`journey-nav ${vertical ? "is-vertical" : "is-horizontal"}`} aria-label="Journey stages">
      <button
        type="button"
        className="journey-nav-arrow"
        onClick={onPrev}
        disabled={currentIndex === 0}
        aria-label="Previous stage"
      >
        ‹
      </button>
      <div className="journey-nav-track">
        <AnimatedTrail progress={progress} vertical={vertical} reduce={reduce} />
        <div className="journey-nav-nodes">
          {stages.map((stage) => (
            <StageNode key={stage.id} stage={stage} isActive={stage.index === currentIndex} onSelect={onSelect} />
          ))}
        </div>
      </div>
      <button
        type="button"
        className="journey-nav-arrow"
        onClick={onNext}
        disabled={currentIndex === stages.length - 1}
        aria-label="Next stage"
      >
        ›
      </button>
    </nav>
  );
}
