export function MobileStageControls({ currentIndex, total, onPrev, onNext, onTogglePanel, panelLabel }) {
  return (
    <div className="mobile-controls">
      <button
        type="button"
        className="mobile-controls-btn"
        onClick={onPrev}
        disabled={currentIndex === 0}
        aria-label="Previous stage"
      >
        ‹ Prev
      </button>
      <span className="mobile-controls-count">
        {currentIndex + 1} / {total}
      </span>
      {panelLabel && (
        <button type="button" className="mobile-controls-panel" onClick={onTogglePanel}>
          {panelLabel}
        </button>
      )}
      <button
        type="button"
        className="mobile-controls-btn"
        onClick={onNext}
        disabled={currentIndex === total - 1}
        aria-label="Next stage"
      >
        Next ›
      </button>
    </div>
  );
}
