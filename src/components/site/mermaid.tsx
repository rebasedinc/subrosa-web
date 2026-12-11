import { use, useEffect, useId, useState } from "react";

// Diagrams load Mermaid in the browser, only on pages that have one.
// The Markdown copy for agents keeps the Mermaid text.
const cache = new Map<string, Promise<unknown>>();
function once<T>(key: string, start: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, start());
  return cache.get(key) as Promise<T>;
}

function Diagram({ chart }: { chart: string }) {
  const id = useId().replaceAll(":", "");
  const { default: mermaid } = use(once("mermaid", () => import("mermaid")));
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    fontFamily: "Geist Variable, system-ui, sans-serif",
    // Draw at the natural size: a diagram scrolls in its frame instead of shrinking its text.
    flowchart: { useMaxWidth: false, nodeSpacing: 28, rankSpacing: 36 },
    themeVariables: {
      darkMode: true,
      background: "transparent",
      primaryColor: "#141414",
      primaryTextColor: "#fafafa",
      primaryBorderColor: "#2e2e2e",
      lineColor: "#6b6b6b",
      secondaryColor: "#101010",
      tertiaryColor: "#101010",
      edgeLabelBackground: "#0a0a0a",
      fontSize: "14px",
    },
  });
  const { svg } = use(once(`chart:${chart}`, () => mermaid.render(`mermaid-${id}`, chart)));
  return <div className="mermaid-diagram" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function Mermaid({ chart }: { chart: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <figure className="not-prose my-6 flex justify-center overflow-x-auto rounded-lg border border-border bg-card p-6">
      {mounted ? (
        <Diagram chart={chart} />
      ) : (
        <pre className="text-xs text-muted-foreground">{chart}</pre>
      )}
    </figure>
  );
}
