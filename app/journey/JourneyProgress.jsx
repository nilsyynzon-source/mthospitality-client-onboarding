export function JourneyProgress({ currentIndex, total, overallPct, announce }) {
  return (
    <div className="journey-progress">
      <p className="journey-progress-label">
        Stage {currentIndex + 1} of {total}
      </p>
      {typeof overallPct === "number" && (
        <div className="journey-progress-bar" role="img" aria-label={`${overallPct} percent complete overall`}>
          <div className="journey-progress-fill" style={{ width: `${overallPct}%` }} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
