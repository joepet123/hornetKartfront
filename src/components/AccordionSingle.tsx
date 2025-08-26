"use client";
import { useEffect } from "react";

/**
 * Enables single-open accordion behavior for any container with data-accordion="single".
 * When a <details> is opened, siblings in the same container are closed.
 */
export default function AccordionSingle() {
  useEffect(() => {
    function onToggle(e: Event) {
      const target = e.target as HTMLDetailsElement;
      if (!target || target.tagName !== "DETAILS") return;
      // Find nearest container marked for single accordion behavior
      const container = target.closest('[data-accordion="single"]');
      if (!container) return;
      if (target.open) {
        const siblings = Array.from(container.querySelectorAll('details')) as HTMLDetailsElement[];
        siblings.forEach((d) => {
          if (d !== target) d.open = false;
        });
      }
    }
    document.addEventListener('toggle', onToggle, true);
    return () => document.removeEventListener('toggle', onToggle, true);
  }, []);
  return null;
}
