import { Database, Package, TestTubeDiagonal } from "lucide-react";
import type { BenchmarkWorkflow } from "@/lib/hero-benchmark-results";

const diagrams = {
  worktrees: {
    icon: Database,
    source: ["store", "存储"],
    destinations: [
      ["wt/1", "wt/1"],
      ["wt/2", "wt/2"],
    ],
  },
  parallel: {
    icon: Database,
    source: ["store", "存储"],
    destinations: [
      ["1", "1"],
      ["2", "2"],
      ["3", "3"],
      ["4", "4"],
      ["5", "5"],
    ],
  },
  tests: {
    icon: TestTubeDiagonal,
    source: ["suite", "套件"],
    destinations: [["warm run", "热运行"]],
  },
  ci: {
    icon: Package,
    source: ["build", "构建"],
    destinations: [
      ["shard/1", "分片/1"],
      ["shard/2", "分片/2"],
    ],
  },
} as const;

// A schematic of the workload. Node counts describe the setup and never encode a timing.
export function WorkflowDiagram({
  workflow,
  changedTests,
  chinese,
}: {
  workflow: BenchmarkWorkflow;
  changedTests?: boolean;
  chinese: boolean;
}) {
  const { icon: Icon, source } = diagrams[workflow];
  const destinations = changedTests
    ? [["edit + test", "修改并测试"]]
    : diagrams[workflow].destinations;
  const lang = chinese ? 1 : 0;
  return (
    <svg viewBox="0 0 137 70" className="bench-diagram" aria-hidden="true">
      {destinations.map((label, i) => {
        const count = destinations.length;
        const y = count === 1 ? 30 : 30 + (i - (count - 1) / 2) * (count > 2 ? 13 : 29);
        return (
          <g key={label[0]} data-highlight={workflow !== "worktrees" || i === 1 ? "" : undefined}>
            <path d={`M37 30 H47 C59 30 57 ${y} 71 ${y} H87`} />
            <circle cx="89" cy={y} r="2.8" />
            <text x="99" y={y + 3.4}>
              {label[lang]}
            </text>
          </g>
        );
      })}
      <rect x="10" y="16" width="28" height="28" rx="5" />
      <Icon x="16" y="22" width="16" height="16" strokeWidth="1.5" />
      <text x="24" y="58" textAnchor="middle">
        {source[lang]}
      </text>
    </svg>
  );
}
