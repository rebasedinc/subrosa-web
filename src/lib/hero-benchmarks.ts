import campaign from "../../content/benchmark-campaign.json";
import report from "../../content/benchmark-report.json";
import release from "../../content/release.json";
import {
  benchmarkMatrix,
  benchmarkSupportingMetrics,
  excludedSetups,
  qualifiedHeroBenchmarks,
  type BenchmarkMetric,
  type BenchmarkPlatform,
  type BenchmarkTool,
  type BenchmarkWorkflow,
} from "@/lib/hero-benchmark-results";
import { site } from "@/lib/site";

export const platformNames = {
  "macos-arm64": "macOS Arm64",
  "linux-x64": "Linux x64",
  "linux-arm64": "Linux Arm64",
  "windows-x64": "Windows x64",
} satisfies Record<BenchmarkPlatform, string>;

export const benchmarkToolNames = {
  subrosa: "Subrosa",
  cargo: "Cargo",
  sccache: "Cargo + sccache",
  kache: "Cargo + Kache",
  mbx: "Cargo + mbx",
  "cargo-isolated": "Cargo · separate targets",
  "cargo-shared": "Cargo · shared target",
  mitts: "Mitts",
  "cargo-test": "Cargo test",
  nextest: "Nextest",
  "kache-nextest": "Kache + Nextest",
  "cargo-matrix": "Cargo matrix",
  "rust-cache": "Cargo + Rust Cache",
  "nextest-archive": "Nextest archive",
} satisfies Record<BenchmarkTool, string>;

const qualified = qualifiedHeroBenchmarks(report.hero, release.revision);
const archived = campaign.runs.flatMap((entry) =>
  qualifiedHeroBenchmarks([entry], entry.subrosaRevision, true),
);

export type HeroBenchmarkRow = { key: BenchmarkTool; ms?: number };

function subrosaValue(pair?: string, scale = 1) {
  const raw = pair?.split(" / ")[1];
  const value = Number(raw) * scale;
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 1000) / 1000 : undefined;
}

export function heroBenchmark(workflow: BenchmarkWorkflow, platform: BenchmarkPlatform) {
  const matches = (entry: (typeof qualified)[number]) =>
    entry.workflow === workflow && entry.platform === platform;
  const published = qualified.find(matches);
  const run = published ?? archived.find(matches);
  const host = platformNames[platform];
  const retained =
    workflow === "worktrees" && !run
      ? report.retainedWorktrees.find((result) => result.host === host)
      : undefined;
  const daily =
    workflow === "worktrees" && !run && !retained
      ? report.platforms
          .find((entry) => entry.name === host)
          ?.samples.find((row) => row[1] === "ripgrep worktree 2 build" && row[2] === "cargo")
      : undefined;

  const [cargo, subrosa] =
    daily?.[4].split(" / ").map((value) => Math.round(Number(value) * 1000)) ?? [];
  const timings: Record<string, number | undefined> = run?.mediansMs ??
    retained?.mediansMs ?? { cargo, subrosa };
  const invalid = run && excludedSetups(run);
  const rows: HeroBenchmarkRow[] = benchmarkMatrix[workflow]
    .map((key) => {
      const ms = invalid?.includes(key) ? undefined : timings[key];
      return { key, ms: ms !== undefined && Number.isFinite(ms) && ms > 0 ? ms : undefined };
    })
    .sort((a, b) => (a.ms ?? Infinity) - (b.ms ?? Infinity));
  const fastestBaseline = rows.find((row) => row.key !== "subrosa");
  const supporting: Partial<Record<BenchmarkMetric, number>> = run?.supporting ?? {
    cpuMs: retained?.cpuMs ?? subrosaValue(daily?.[5], 1000),
    memoryMiB: retained?.memoryMiB ?? subrosaValue(daily?.[6]),
    firstEditMs: retained?.firstEdit?.subrosa,
  };

  return {
    rows,
    verified: Boolean(published),
    pairs: run?.trials ?? retained?.pairs ?? (daily ? Number(daily[3]) : undefined),
    revision: run?.subrosaRevision ?? (daily ? report.revision : undefined),
    projectRevision: run?.projectRevision,
    firstEdit: retained?.firstEdit,
    supporting: benchmarkSupportingMetrics[workflow].flatMap((key) => {
      const value = supporting[key];
      return value === undefined ? [] : [{ key, value }];
    }),
    comparison:
      run && invalid && fastestBaseline?.ms
        ? { baseline: fastestBaseline.key, ratio: fastestBaseline.ms / run.mediansMs.subrosa }
        : undefined,
    github: run ? `${site.repo}/blob/${run.subrosaRevision}/${run.reproduce}` : undefined,
  };
}

export function formatHeroDuration(milliseconds: number, runner = false) {
  if (runner) return `${(milliseconds / 60_000).toFixed(2)} min`;
  return milliseconds < 1000 ? `${milliseconds} ms` : `${(milliseconds / 1000).toFixed(3)} s`;
}
