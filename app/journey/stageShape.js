/**
 * Shared data contract for both journeys (owner report + staff training).
 * One component library renders either source without branching on it —
 * only the two adapters (lib/ownerStages.mjs and content/trainingStages.js)
 * differ in how they produce this shape.
 *
 * @typedef {Object} StageSectionItem
 * @property {string} title
 * @property {string} [detail]
 * @property {string} [meta]        - e.g. a date, a status label
 * @property {'default'|'done'|'progress'|'scheduled'} [tone]
 *
 * @typedef {Object} StageSection
 * @property {string} key                       - stable id, e.g. "overview"
 * @property {string} label                      - exact visible heading, never renamed
 * @property {'text'|'list'|'cards'} kind
 * @property {string} [body]                     - for kind:"text"
 * @property {StageSectionItem[]} [items]         - for kind:"list"|"cards"
 * @property {boolean} alwaysVisible              - false => rendered inside ExpandableSection
 *
 * @typedef {Object} DecisionMatrixRow
 * @property {string} condition
 * @property {string} action
 * @property {string} [owner]
 * @property {string} [threshold]
 *
 * @typedef {Object} SystemsGridItem
 * @property {string} name
 * @property {string} purpose
 * @property {string} [link]
 *
 * @typedef {Object} Stage
 * @property {string} id
 * @property {number} index                       - 0-based
 * @property {string} eyebrow                      - "Phase 2 of 5" / "Module 6"
 * @property {string} title
 * @property {string} description
 * @property {'pending'|'active'|'complete'} status
 * @property {StageSection[]} sections
 * @property {{title?: string, rows: DecisionMatrixRow[]}} [decisionMatrix]
 * @property {SystemsGridItem[]} [systemsGrid]
 * @property {'mountains'|'cabin'|'compass'|'trees'|'pin'} illustrationKey
 */

const VALID_ILLUSTRATIONS = new Set(["mountains", "cabin", "compass", "trees", "pin"]);
const VALID_STATUS = new Set(["pending", "active", "complete"]);
const VALID_SECTION_KIND = new Set(["text", "list", "cards"]);

/**
 * Dev-only runtime check — throws with a precise message instead of letting
 * a malformed Stage fail silently or render blank deep inside the tree.
 * @param {Stage} stage
 */
export function validateStage(stage) {
  if (!import.meta.env?.DEV) return;
  const where = `Stage "${stage?.id ?? "(no id)"}"`;
  if (!stage || typeof stage !== "object") throw new Error(`${where}: not an object`);
  if (typeof stage.id !== "string" || !stage.id) throw new Error(`${where}: missing id`);
  if (typeof stage.title !== "string" || !stage.title) throw new Error(`${where}: missing title`);
  if (!VALID_STATUS.has(stage.status)) throw new Error(`${where}: invalid status "${stage.status}"`);
  if (!VALID_ILLUSTRATIONS.has(stage.illustrationKey)) {
    throw new Error(`${where}: invalid illustrationKey "${stage.illustrationKey}"`);
  }
  if (!Array.isArray(stage.sections)) throw new Error(`${where}: sections must be an array`);
  for (const section of stage.sections) {
    if (!section.key || !section.label) throw new Error(`${where}: section missing key/label`);
    if (!VALID_SECTION_KIND.has(section.kind)) {
      throw new Error(`${where}: section "${section.key}" has invalid kind "${section.kind}"`);
    }
    if (section.kind !== "text" && !Array.isArray(section.items)) {
      throw new Error(`${where}: section "${section.key}" (kind ${section.kind}) needs items[]`);
    }
  }
}

/** @param {Stage[]} stages */
export function validateStages(stages) {
  if (!import.meta.env?.DEV) return;
  stages.forEach(validateStage);
}
