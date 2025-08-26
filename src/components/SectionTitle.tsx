import React from "react";

interface SectionTitleProps {
  children: React.ReactNode;
  highlight?: string; // the word to highlight; if not provided, will try to highlight the last word
}

export default function SectionTitle({ children, highlight }: SectionTitleProps) {
  // Render children as string and wrap the highlight word with span secondary
  const text = typeof children === 'string' ? children : '';
  let before = children;
  let toHighlight = '';

  if (typeof children === 'string') {
    const parts = children.trim().split(/\s+/);
    if (highlight) {
      const idx = parts.findIndex(p => p.toLowerCase() === highlight.toLowerCase());
      if (idx >= 0) {
        before = parts.slice(0, idx).join(' ') + (idx > 0 ? ' ' : '') + parts[idx];
        toHighlight = parts.slice(idx + 1).join(' ');
      }
    }
  }

  // Fallback: just render children and let page provide its own <span>
  return (
    <h2 className="text-2xl md:text-3xl font-semibold md:font-bold text-center">
      {children}
    </h2>
  );
}
