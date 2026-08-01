import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { TrainingJourney } from "./journey/TrainingJourney.jsx";
import { AdminBanner } from "./journey/AdminBanner.jsx";

function readInjectedData() {
  const el = document.getElementById("journey-data");
  return el ? JSON.parse(el.textContent) : { stages: [], contact: {} };
}

function OwnerApp() {
  const [data] = useState(readInjectedData);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/whoami")
      .then((r) => (r.ok ? r.json() : { isAdmin: false }))
      .then((info) => {
        if (!cancelled) setIsAdmin(!!info.isAdmin);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const panel = {
    toggleLabel: "Questions along the way?",
    title: "Questions along the way?",
    content: (
      <div>
        <p>{data.contact?.label ?? "Reach us any time:"}</p>
        <ul className="contact-lines">
          <li>
            <span className="contact-k">Call or text</span> {data.contact?.phone}
          </li>
          <li>
            <span className="contact-k">Email</span>{" "}
            <a href={`mailto:${data.contact?.email ?? ""}`}>{data.contact?.email}</a>
          </li>
        </ul>
        <details>
          <summary>How often is this page updated?</summary>
          <p>
            This page refreshes automatically several times a day, straight from our onboarding
            workroom — what you see is the live plan, not a copy.
          </p>
        </details>
        <details>
          <summary>What do the statuses mean?</summary>
          <p>
            <strong>Complete</strong> — finished and verified. <strong>In progress</strong> — our
            team is actively working on it. <strong>Scheduled</strong> — booked on the calendar
            for the date shown.
          </p>
        </details>
        <details>
          <summary>Can dates shift?</summary>
          <p>
            Occasionally — photography, installs, and inspections depend on vendor calendars. If
            a date that affects you moves, we'll reach out directly; this page always shows the
            current plan.
          </p>
        </details>
        <p style={{ marginTop: 12, fontSize: "0.8rem" }}>
          <a href="/api/logout">Sign out</a>
        </p>
      </div>
    ),
  };

  return (
    <TrainingJourney
      stages={data.stages}
      overallPct={data.overallPct}
      banner={isAdmin ? <AdminBanner propertyName={data.propertyName} /> : null}
      panel={panel}
    />
  );
}

createRoot(document.getElementById("root")).render(<OwnerApp />);
