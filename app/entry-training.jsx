import { createRoot } from "react-dom/client";
import { TrainingJourney } from "./journey/TrainingJourney.jsx";
import { trainingStages, TRAINING_DRAFT_NOTICE } from "./content/trainingStages.js";

function TrainingApp() {
  const panel = {
    toggleLabel: "About this draft",
    title: "About this draft",
    content: (
      <div>
        <p>{TRAINING_DRAFT_NOTICE}</p>
        <p style={{ marginTop: 10 }}>
          This journey has 17 modules covering Mountain Hospitality's day-to-day systems and
          standards. Use the trail above to jump to any module, or Next/Previous to go in order.
        </p>
        <p style={{ marginTop: 12, fontSize: "0.8rem" }}>
          <a href="/admin/">Back to /admin/</a> · <a href="/api/logout">Sign out</a>
        </p>
      </div>
    ),
  };

  return (
    <TrainingJourney
      stages={trainingStages}
      banner={<div className="draft-banner">{TRAINING_DRAFT_NOTICE}</div>}
      panel={panel}
    />
  );
}

createRoot(document.getElementById("root")).render(<TrainingApp />);
