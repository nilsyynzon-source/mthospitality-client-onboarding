import { motion } from "framer-motion";

export function StageNode({ stage, isActive, onSelect }) {
  return (
    <button
      type="button"
      className={`stage-node stage-node--${stage.status}${isActive ? " is-active" : ""}`}
      onClick={() => onSelect(stage.index)}
      aria-current={isActive ? "step" : undefined}
      aria-label={`Stage ${stage.index + 1}: ${stage.title}`}
    >
      <motion.span className="stage-node-dot" whileHover={{ scale: 1.14 }} whileTap={{ scale: 0.92 }}>
        {stage.status === "complete" ? "✓" : stage.index + 1}
      </motion.span>
      <span className="stage-node-label">{stage.title}</span>
    </button>
  );
}
