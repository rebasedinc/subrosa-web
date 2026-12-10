import type { ReactNode } from "react";

/**
 * Shows a Markdown list of links as cards. The page source stays a plain list,
 * so the Markdown copy for agents reads as one.
 */
export function PathCards({ children }: { children: ReactNode }) {
  return <div className="path-cards not-prose">{children}</div>;
}
