// Placeholder staff-training content — Mountain Hospitality doesn't have a
// written training journey yet (checked the repo and the connected Notion
// workspace; nothing matched). This is realistic sample content so the
// journey framework can be built and reviewed now; swap it for real SOP
// copy later without touching any component — that's the point of the
// shared Stage contract (see app/journey/stageShape.js).

export const TRAINING_DRAFT_NOTICE =
  "Draft — placeholder content for review, not yet approved SOPs.";

const ILLUSTRATIONS = ["mountains", "cabin", "compass", "trees", "pin"];

function stage(index, title, description, sections, extra = {}) {
  return {
    id: `training-${index}`,
    index,
    eyebrow: `Module ${index + 1} of 17`,
    title,
    description,
    status: index === 0 ? "active" : "pending",
    illustrationKey: ILLUSTRATIONS[index % ILLUSTRATIONS.length],
    sections,
    ...extra,
  };
}

function list(key, label, items, alwaysVisible = false) {
  return { key, label, kind: "list", items, alwaysVisible };
}

function text(key, label, body, alwaysVisible = true) {
  return { key, label, kind: "text", body, alwaysVisible };
}

const item = (title, detail) => ({ title, detail });

export const trainingStages = [
  stage(
    0,
    "Welcome & How to Use This Guide",
    "A short orientation before the real modules start.",
    [
      text(
        "overview",
        "Overview",
        "This journey walks new team members through how Mountain Hospitality runs — the systems we use, the standards guests and owners expect, and what to do when something goes wrong. Work through it in order the first time; after that, use it as a reference.",
      ),
      list(
        "key-principles",
        "Key principles",
        [
          item("Guests and owners should never see two different answers to the same question."),
          item("When in doubt, escalate — asking is always the right call."),
          item("Every module ends with the systems and people it touches."),
        ],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("This journey (bookmark it)"), item("Team Slack/chat for questions")]),
      list("required-actions", "Required actions", [item("Read through all 17 modules before your first solo shift.")]),
      list("escalation-rules", "Escalation rules", [item("Not applicable to this module.")]),
      list("related-resources", "Related resources", [item("Employee handbook (linked separately)")]),
    ],
  ),
  stage(
    1,
    "Company Overview & Service Philosophy",
    "Who we are and what we're actually selling.",
    [
      text(
        "overview",
        "Overview",
        "Mountain Hospitality manages short-term rental properties on behalf of owners. We're the layer between the property and both the guest staying in it and the owner who trusts us with it — our job is to make both sides feel taken care of without needing to talk to each other directly.",
      ),
      list(
        "key-principles",
        "Key principles",
        [item("Owners judge us on communication as much as on revenue."), item("Guests judge us on how fast and how kindly we respond.")],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("Company handbook / brand guide")]),
      list("required-actions", "Required actions", [item("Be able to describe our service in one sentence to a guest or owner.")]),
      list("escalation-rules", "Escalation rules", [item("Not applicable to this module.")]),
      list("related-resources", "Related resources", [item("Owner welcome packet template")]),
    ],
  ),
  stage(
    2,
    "Brand Voice & Guest Communication Standards",
    "How we sound, in every channel.",
    [
      text(
        "overview",
        "Overview",
        "Every message a guest or owner receives — text, email, in-app — should read like it came from the same warm, competent team, regardless of who actually typed it.",
      ),
      list(
        "key-principles",
        "Key principles",
        [item("Warm but efficient — no filler, no corporate stiffness."), item("Acknowledge the person's feeling before the facts."), item("Never leave a message unanswered overnight without at least an ack.")],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("Guest messaging platform"), item("Canned-response library")]),
      list("required-actions", "Required actions", [item("Use the canned-response library as a starting point, not a script to paste verbatim.")]),
      list("escalation-rules", "Escalation rules", [item("Angry or upset guest message → see Module 11 (Guest Issue Triage).")]),
      list("related-resources", "Related resources", [item("Tone & voice examples doc")]),
    ],
  ),
  stage(
    3,
    "Reservation & Booking Systems (PMS Overview)",
    "The system of record for every stay.",
    [
      text(
        "overview",
        "Overview",
        "The property management system (PMS) holds every reservation, guest contact, and calendar block. If it's not in the PMS, it didn't happen — always work from there, not from memory or a side channel.",
      ),
      list("key-principles", "Key principles", [item("The calendar in the PMS is the single source of truth."), item("Never double-book across channels — the PMS syncs OTA calendars automatically; report any drift immediately.")], true),
      list("tools-systems", "Tools or systems", [item("PMS (reservation + calendar system)"), item("Channel manager (Airbnb/Vrbo sync)")]),
      list("required-actions", "Required actions", [item("Complete PMS basic-navigation walkthrough with a manager.")]),
      list("escalation-rules", "Escalation rules", [item("Suspected double-booking → notify a manager immediately, do not resolve solo.")]),
      list("related-resources", "Related resources", [item("PMS quick-reference card")]),
    ],
  ),
  stage(
    4,
    "Pre-Arrival Guest Communication SOP",
    "What a guest should hear before they show up.",
    [
      text("overview", "Overview", "A predictable sequence of messages before check-in reduces day-of questions and sets expectations."),
      list(
        "key-principles",
        "Key principles",
        [item("Booking confirmation → 7 days out → 24 hours out → check-in-day access details."), item("Access instructions go out no earlier than 24 hours before check-in, for security.")],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("Automated messaging sequences in the PMS"), item("Digital guidebook")]),
      list("required-actions", "Required actions", [item("Verify the automated sequence fired correctly for each new listing.")]),
      list("escalation-rules", "Escalation rules", [item("Guest reports no messages received → check automation status, resend manually, notify manager if automation is broken.")]),
      list("related-resources", "Related resources", [item("Message sequence templates")]),
    ],
  ),
  stage(
    5,
    "Check-In & Smart Lock / Access SOP",
    "Getting guests through the door without a hitch.",
    [
      text("overview", "Overview", "Most properties use smart locks with unique, time-boxed codes generated per reservation. Manual key handoffs are the exception, not the norm."),
      list("key-principles", "Key principles", [item("Codes activate at official check-in time and deactivate at check-out — never share a permanent code."), item("Test every new lock installation with a real code before go-live.")], true),
      list("tools-systems", "Tools or systems", [item("Smart lock platform"), item("PMS access-code automation")]),
      list("required-actions", "Required actions", [item("Know how to generate a manual backup code if automation fails.")]),
      list("escalation-rules", "Escalation rules", [item("Guest locked out → generate backup code immediately; if lock is unresponsive, dispatch per Module 10.")]),
      list("related-resources", "Related resources", [item("Lock platform troubleshooting guide")]),
    ],
  ),
  stage(
    6,
    "In-Stay Guest Support & Response-Time SLAs",
    "How fast is fast enough.",
    [
      text("overview", "Overview", "Guests expect a human response quickly, at any hour, for anything that affects their stay."),
      list(
        "key-principles",
        "Key principles",
        [item("Acknowledge every guest message within 15 minutes, resolve or set an expectation within 1 hour."), item("Urgent/safety issues: acknowledge within 5 minutes.")],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("Guest messaging platform with push notifications"), item("On-call rotation schedule")]),
      list("required-actions", "Required actions", [item("Keep notifications on during your on-call shift.")]),
      list("escalation-rules", "Escalation rules", [item("Can't resolve within SLA → loop in a manager before the deadline, not after.")]),
      list("related-resources", "Related resources", [item("On-call schedule")]),
    ],
  ),
  stage(
    7,
    "Housekeeping & Turnover Standards",
    "What \"clean\" means here.",
    [
      text("overview", "Overview", "Turnovers happen on a tight same-day window between checkout and the next check-in — consistency matters more than any single deep-clean."),
      list("key-principles", "Key principles", [item("Every property has a standardized room-by-room checklist."), item("Photo proof of completed turnover is required before a property is marked ready.")], true),
      list("tools-systems", "Tools or systems", [item("Cleaning sync/scheduling platform"), item("Turnover checklist app")]),
      list("required-actions", "Required actions", [item("Confirm turnover checklist submission before releasing a property as guest-ready.")]),
      list("escalation-rules", "Escalation rules", [item("Turnover running late with a same-day check-in → notify manager to arrange late check-in messaging.")]),
      list("related-resources", "Related resources", [item("Per-property cleaning checklist")]),
    ],
  ),
  stage(
    8,
    "Inspection & Quality Assurance SOP",
    "Catching problems before the guest does.",
    [
      text("overview", "Overview", "Periodic in-person inspections catch wear-and-tear and maintenance needs that day-to-day turnovers can miss."),
      list("key-principles", "Key principles", [item("Every property gets a full inspection on a set cadence, independent of turnovers."), item("Anything found gets logged, not just fixed silently.")], true),
      list("tools-systems", "Tools or systems", [item("Inspection checklist app")]),
      list("required-actions", "Required actions", [item("Log every inspection finding, even minor ones.")]),
      list("escalation-rules", "Escalation rules", [item("Safety hazard found → follow Module 15 (Emergency Procedures) immediately.")]),
      list("related-resources", "Related resources", [item("Inspection checklist template")]),
    ],
  ),
  stage(
    9,
    "Maintenance Requests & Vendor Dispatch",
    "Getting the right person there fast.",
    [
      text("overview", "Overview", "Most issues route to a small bench of trusted vendors per property/region — dispatch is about picking the right one and setting expectations with the guest."),
      list("key-principles", "Key principles", [item("Always tell the affected guest a realistic ETA, even if it's \"we're working on it.\""), item("Log every dispatch so recurring issues are visible.")], true),
      list("tools-systems", "Tools or systems", [item("Maintenance ticketing/dispatch system"), item("Vendor contact list per property")]),
      list("required-actions", "Required actions", [item("Confirm vendor arrival and resolution, don't just assume the ticket closed itself.")]),
      list("escalation-rules", "Escalation rules", [item("No utility (power/water/heat/AC) → treat as urgent, see Module 15.")]),
      list("related-resources", "Related resources", [item("Vendor contact directory")]),
    ],
  ),
  stage(
    10,
    "Guest Issue Triage & Escalation Matrix",
    "Deciding how big a problem actually is.",
    [
      text("overview", "Overview", "Not every complaint needs the same response. Triage quickly, using severity — not how upset the guest sounds — as the primary signal."),
      list("key-principles", "Key principles", [item("Classify first, respond second — a calm-sounding safety issue still outranks a loud minor one.")], true),
      list("tools-systems", "Tools or systems", [item("Guest messaging platform"), item("Manager on-call line")]),
      list("required-actions", "Required actions", [item("Use the matrix below before drafting any reply to an upset guest.")]),
      list("escalation-rules", "Escalation rules", [item("Anything rated High or above → manager notified before guest reply is sent.")]),
      list("related-resources", "Related resources", [item("Guest crisis response playbook")]),
    ],
    {
      decisionMatrix: {
        title: "Severity → response",
        rows: [
          { condition: "Minor inconvenience (e.g. slow wifi)", action: "Acknowledge, fix within SLA", owner: "On-call staff", threshold: "Low" },
          { condition: "Cleanliness or comfort issue", action: "Apologize, offer fix or partial credit", owner: "On-call staff", threshold: "Medium" },
          { condition: "Safety hazard or major failure (no heat/AC, lockout, pests)", action: "Immediate response, dispatch, manager notified", owner: "Manager", threshold: "High" },
          { condition: "Injury, threat to leave, public review threat", action: "Manager takes over communication directly", owner: "Manager / Owner-line", threshold: "Critical" },
        ],
      },
    },
  ),
  stage(
    11,
    "Refunds, Compensation & Approval Thresholds",
    "What you're allowed to offer, and when to ask first.",
    [
      text("overview", "Overview", "Proactive, appropriately-sized compensation resolves most complaints faster than a guest asking for it — but every offer has a dollar ceiling tied to your role."),
      list("key-principles", "Key principles", [item("Offer compensation before the guest demands it, when the situation warrants it."), item("Never promise a refund amount you're not authorized to approve.")], true),
      list("tools-systems", "Tools or systems", [item("PMS refund/credit tool")]),
      list("required-actions", "Required actions", [item("Log every compensation decision with the reason.")]),
      list("escalation-rules", "Escalation rules", [item("Request above your threshold → get manager sign-off before responding to the guest.")]),
      list("related-resources", "Related resources", [item("Compensation policy doc")]),
    ],
    {
      decisionMatrix: {
        title: "Approval thresholds",
        rows: [
          { condition: "On-call staff", action: "Up to a small fixed credit", owner: "Self-approved", threshold: "$ (low)" },
          { condition: "Team lead", action: "Partial night credit", owner: "Self-approved", threshold: "$$ (medium)" },
          { condition: "Manager", action: "Full night / stay credit", owner: "Self-approved", threshold: "$$$ (high)" },
          { condition: "Above manager threshold", action: "Owner or director sign-off required", owner: "Escalate", threshold: "$$$$" },
        ],
      },
    },
  ),
  stage(
    12,
    "Pricing & Revenue Management Systems",
    "How nightly rates get set.",
    [
      text("overview", "Overview", "Rates adjust dynamically based on demand, season, and comparable listings — day-to-day staff generally don't hand-edit pricing, but should understand how it works to answer owner questions."),
      list("key-principles", "Key principles", [item("Pricing tool recommendations are a starting point; manual overrides are logged with a reason.")], true),
      list("tools-systems", "Tools or systems", [item("Dynamic pricing tool"), item("PMS rate calendar")]),
      list("required-actions", "Required actions", [item("Know where to check current pricing rules for a property when an owner asks.")]),
      list("escalation-rules", "Escalation rules", [item("Owner requests a manual rate change → route to the revenue manager.")]),
      list("related-resources", "Related resources", [item("Pricing strategy overview")]),
    ],
  ),
  stage(
    13,
    "Damage, Incident & Insurance Claims SOP",
    "Documenting before anything gets fixed.",
    [
      text("overview", "Overview", "Property damage and guest incidents need to be documented thoroughly before repairs happen, so claims (guest-caused or otherwise) can actually be filed."),
      list("key-principles", "Key principles", [item("Photos and a written timeline first, repair second — unless it's a safety issue."), item("Never admit fault or promise a claim outcome to a guest.")], true),
      list("tools-systems", "Tools or systems", [item("Incident report form"), item("Insurance/claims contact")]),
      list("required-actions", "Required actions", [item("File an incident report the same day for any damage or injury.")]),
      list("escalation-rules", "Escalation rules", [item("Any injury, regardless of severity → manager notified immediately, see Module 15.")]),
      list("related-resources", "Related resources", [item("Incident report template")]),
    ],
  ),
  stage(
    14,
    "Emergency Procedures (Weather, Safety, Lockouts)",
    "The moments that override every other SOP.",
    [
      text("overview", "Overview", "Severe weather, safety hazards, and true emergencies get a different playbook than a normal guest issue — speed and escalation matter more than following the usual message templates."),
      list(
        "key-principles",
        "Key principles",
        [item("Guest safety comes before property protection, every time."), item("When unsure if something qualifies as an emergency, treat it as one.")],
        true,
      ),
      list("tools-systems", "Tools or systems", [item("Emergency contact tree"), item("Local emergency services info per property")]),
      list("required-actions", "Required actions", [item("Know the emergency contact tree for your assigned properties before your first on-call shift.")]),
      list("escalation-rules", "Escalation rules", [item("Any life-safety concern → call local emergency services first, notify manager immediately after.")]),
      list("related-resources", "Related resources", [item("Full guest crisis / emergency playbook")]),
    ],
  ),
  stage(
    15,
    "Owner Communication & Reporting Standards",
    "Keeping owners in the loop without overwhelming them.",
    [
      text("overview", "Overview", "Owners get a predictable rhythm of updates — regular performance summaries plus immediate notice of anything unusual — instead of radio silence punctuated by bad-news calls."),
      list("key-principles", "Key principles", [item("Owners hear about a significant issue from us before they hear about it any other way."), item("Reports are consistent in format across all properties.")], true),
      list("tools-systems", "Tools or systems", [item("Owner reporting dashboard / progress page"), item("Owner communication line")]),
      list("required-actions", "Required actions", [item("Confirm scheduled owner reports actually went out.")]),
      list("escalation-rules", "Escalation rules", [item("Owner is upset or escalating → manager takes over the conversation.")]),
      list("related-resources", "Related resources", [item("Owner report template")]),
    ],
  ),
  stage(
    16,
    "Tools & Systems Reference",
    "Everything from this journey, in one place.",
    [
      text("overview", "Overview", "A single reference for every platform mentioned across the previous modules — bookmark this one."),
      list("key-principles", "Key principles", [item("If a tool you need isn't listed here, ask — don't guess at a workaround.")], true),
      list("tools-systems", "Tools or systems", [item("See the systems reference below.")]),
      list("required-actions", "Required actions", [item("Confirm you have working login access to every system below before your first solo shift.")]),
      list("escalation-rules", "Escalation rules", [item("Locked out of any system → IT/manager, not a workaround.")]),
      list("related-resources", "Related resources", [item("Access request form")]),
    ],
    {
      systemsGrid: [
        { name: "PMS (reservations & calendar)", purpose: "Source of truth for every booking, guest contact, and access code" },
        { name: "Channel manager", purpose: "Syncs the calendar across Airbnb, Vrbo, and other OTAs" },
        { name: "Smart lock platform", purpose: "Generates and revokes time-boxed guest access codes" },
        { name: "Guest messaging platform", purpose: "All guest-facing communication, pre-arrival through checkout" },
        { name: "Cleaning sync / scheduling", purpose: "Coordinates turnovers between checkout and next check-in" },
        { name: "Maintenance ticketing", purpose: "Logs and dispatches repair/vendor requests" },
        { name: "Dynamic pricing tool", purpose: "Recommends nightly rates based on demand and season" },
        { name: "Owner reporting dashboard", purpose: "Owner-facing progress and performance reporting" },
      ],
    },
  ),
];
