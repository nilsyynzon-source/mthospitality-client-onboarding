import { useState, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionBody } from "./ContentCard.jsx";

export function ExpandableSection({ section, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="expandable">
      <button
        type="button"
        className="expandable-summary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={`expandable-caret${open ? " is-open" : ""}`} aria-hidden="true">
          ›
        </span>
        {section.label}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="expandable-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <div className="expandable-body-inner">
              <SectionBody section={section} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
