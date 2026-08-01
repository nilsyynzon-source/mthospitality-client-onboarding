import { useEffect } from "react";

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

/**
 * Arrow keys step through stages, Home/End jump to the ends. Ignored while
 * focus is in a form control, or a modifier key is held.
 */
export function useStageKeyboardNav({ onNext, onPrev, onFirst, onLast, enabled = true }) {
  useEffect(() => {
    if (!enabled) return undefined;

    function onKeyDown(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (target && (EDITABLE_TAGS.has(target.tagName) || target.isContentEditable)) return;

      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
          e.preventDefault();
          onNext?.();
          break;
        case "ArrowLeft":
        case "ArrowUp":
          e.preventDefault();
          onPrev?.();
          break;
        case "Home":
          e.preventDefault();
          onFirst?.();
          break;
        case "End":
          e.preventDefault();
          onLast?.();
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, onNext, onPrev, onFirst, onLast]);
}
