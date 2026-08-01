// Maps a client's onboarding task data into the shared Stage[] contract
// (see app/journey/stageShape.js) consumed by the React journey UI.
//
// 5 stages, 1:1 with clients.json's phaseOrder — no new phases invented, no
// section renamed. Each stage keeps the exact section labels the previous
// static report used: "Where things stand", "Happening now", "Up next",
// "Recently completed". The contact/FAQ card is NOT a stage — it's rendered
// as persistent chrome by TrainingJourney, outside the stage carousel.

const isDone = (task) => /^(complete|done)/i.test(task.ownerStatus ?? "");

function fmtDate(iso, opts = { month: "short", day: "numeric" }) {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", opts).format(d);
}

function toneFor(task) {
  if (isDone(task)) return "done";
  return /progress/i.test(task.ownerStatus ?? "") ? "progress" : "scheduled";
}

function taskItem(task, { withDate = true } = {}) {
  return {
    title: task.title,
    meta: withDate ? fmtDate(task.dateScheduled) ?? undefined : undefined,
    tone: toneFor(task),
  };
}

/**
 * @param {{name: string, startDate: string}} client
 * @param {{tasks: Array<Object>}} data
 * @param {string[]} phaseOrder
 * @returns {{stages: import('../app/journey/stageShape.js').Stage[], overallPct: number, contact: {overview: string}}}
 */
export function buildOwnerStages(client, data, phaseOrder) {
  const tasks = data.tasks ?? [];

  const phases = [...phaseOrder];
  for (const t of tasks) {
    if (!phases.includes(t.phase)) phases.push(t.phase);
  }

  const byPhase = new Map(phases.map((p) => [p, []]));
  for (const t of tasks) byPhase.get(t.phase)?.push(t);

  const nonEmptyPhases = phases.filter((p) => (byPhase.get(p) ?? []).length > 0);
  const doneCount = tasks.filter(isDone).length;
  const overallPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const currentPhase = nonEmptyPhases.find((p) => byPhase.get(p).some((t) => !isDone(t))) ?? null;

  const stages = nonEmptyPhases.map((phase, index) => {
    const list = byPhase.get(phase);
    const done = list.filter(isDone).length;
    const pct = Math.round((done / list.length) * 100);
    const status = phase === currentPhase ? "active" : pct === 100 ? "complete" : "pending";

    const open = list
      .filter((t) => !isDone(t))
      .sort((a, b) => (a.dateScheduled ?? "9999").localeCompare(b.dateScheduled ?? "9999"));
    const recentDone = list
      .filter(isDone)
      .sort((a, b) => (b.dateScheduled ?? "").localeCompare(a.dateScheduled ?? ""))
      .slice(0, 5);
    const nextItem = open[0];

    const sections = [
      {
        key: "where-things-stand",
        label: "Where things stand",
        kind: "text",
        body: `${done} of ${list.length} tasks complete in this phase (${pct}%).`,
        alwaysVisible: true,
      },
      {
        key: "happening-now",
        label: "Happening now",
        kind: "list",
        items: open.length
          ? open.map((t) => taskItem(t))
          : [{ title: "Nothing open in this phase — onboarding is complete! 🎉", tone: "done" }],
        alwaysVisible: true,
      },
      {
        key: "up-next",
        label: "Up next",
        kind: "list",
        items: nextItem
          ? [taskItem(nextItem)]
          : [{ title: "No upcoming scheduled items — we'll reach out with next steps." }],
        alwaysVisible: true,
      },
      {
        key: "recently-completed",
        label: "Recently completed",
        kind: "list",
        items: recentDone.length
          ? recentDone.map((t) => taskItem(t))
          : [{ title: "Completed items will appear here as we go." }],
        alwaysVisible: false,
      },
    ];

    return {
      id: `phase-${index}`,
      index,
      eyebrow: `Phase ${index + 1} of ${nonEmptyPhases.length}`,
      title: phase,
      description:
        status === "active"
          ? `We're in the ${phase} phase right now.`
          : status === "complete"
            ? `${phase} is complete.`
            : `${phase} is coming up next.`,
      status,
      sections,
      illustrationKey: ["mountains", "cabin", "compass", "trees", "pin"][index % 5],
    };
  });

  return {
    stages,
    overallPct,
    startDateLabel: fmtDate(client.startDate, { month: "long", day: "numeric", year: "numeric" }),
  };
}
