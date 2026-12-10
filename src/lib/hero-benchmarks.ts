import report from "../../content/benchmark-report.json";
import campaign from "../../content/benchmark-campaign.json";
import release from "../../content/release.json";
import {
  benchmarkMatrix,
  benchmarkSupportingMetrics,
  excludedSetups,
  type BenchmarkSample,
  type QualifiedBenchmark,
  qualifiedHeroBenchmarks,
  type BenchmarkMetric,
  type BenchmarkPlatform,
  type BenchmarkTool,
  type BenchmarkWorkflow,
} from "@/lib/hero-benchmark-results";
import { platformLabel, platformNames } from "@/lib/platforms";
import { site } from "@/lib/site";

const benchmarkToolNames = {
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
  "kache-nextest": "Cargo + Kache + Nextest",
  "cargo-matrix": "Cargo matrix",
  "rust-cache": "Cargo + Rust Cache",
  "nextest-archive": "Nextest archive",
} satisfies Record<BenchmarkTool, string>;

const localizedToolNames: Partial<Record<BenchmarkTool, string>> = {
  "cargo-isolated": "Cargo · 独立目标目录",
  "cargo-shared": "Cargo · 共享目标目录",
  "cargo-matrix": "Cargo 矩阵",
  "nextest-archive": "Nextest 归档",
};

export function benchmarkToolLabel(key: BenchmarkTool, chinese: boolean) {
  return (chinese && localizedToolNames[key]) || benchmarkToolNames[key];
}

// Before a tag exists, preview a campaign against its pinned report revision.
const qualified = qualifiedHeroBenchmarks(report.hero ?? [], release.revision || report.revision);
const dailyWorkloads = {
  worktrees: ["ripgrep worktree 2 build", "cargo", "cargo"],
  parallel: ["ripgrep cold, 5 clients of each", "cargo (separate targets)", "cargo-isolated"],
  tests: ["semver warm test, defaults", "cargo", "cargo-test"],
} as const;

export type HeroBenchmarkRow = { key: BenchmarkTool; ms: number };
export type BenchmarkScenario = BenchmarkWorkflow | "parallelDaily" | "testsDaily";

function readPair(raw: string | undefined, scale = 1) {
  if (!raw) return;
  const parts = raw.split(" / ");
  if (parts.length !== 2 || parts.some((part) => !part.trim())) return;
  const [cargo, subrosa] = parts.map((part) => Math.round(Number(part) * scale * 1000) / 1000);
  if ([cargo, subrosa].every((n) => Number.isFinite(n) && n >= 0)) return { cargo, subrosa };
}

export type ResourceKey = "cpuMs" | "memoryMiB" | "diskMiB" | "writesMiB";
type Resources = Partial<Record<ResourceKey, number>>;
type ResourceReadings = Partial<Record<BenchmarkTool, Resources>>;
type RetainedPair = (typeof report.retainedWorktrees)[number] & {
  resources?: ResourceReadings;
  editResources?: ResourceReadings;
};

const archived = campaign.runs.map((entry) => ({
  run: qualifiedHeroBenchmarks([entry], entry.subrosaRevision, true)[0],
  sourcePath: entry.sourcePath,
}));

const measuredStep = {
  worktrees: "worktree B build",
  parallel: "five builds at once",
  tests: "validation after the edit",
  ci: "",
};

function rankedRows(
  workflow: BenchmarkWorkflow,
  times: Partial<Record<BenchmarkTool, number>>,
  invalid: BenchmarkTool[] = [],
) {
  return benchmarkMatrix[workflow]
    .flatMap((key) => {
      const ms = times[key];
      return ms !== undefined && Number.isFinite(ms) && ms > 0 && !invalid.includes(key)
        ? [{ key, ms }]
        : [];
    })
    .sort((a, b) => a.ms - b.ms);
}

function dailyResources(row: string[] | undefined, tool: BenchmarkTool): ResourceReadings {
  if (!row) return {};
  const ours: Resources = {};
  const theirs: Resources = {};
  for (const [index, key, scale] of [
    [5, "cpuMs", 1000],
    [6, "memoryMiB", 1],
    [7, "writesMiB", 1],
  ] as const) {
    const pair = readPair(row[index], scale);
    if (pair) {
      ours[key] = pair.subrosa;
      theirs[key] = pair.cargo;
    }
  }
  return { subrosa: ours, [tool]: theirs };
}

function sampleResources(samples: BenchmarkSample[]): ResourceReadings {
  const ours = samples.find((sample) => sample.tool === "subrosa");
  const readings: ResourceReadings = {};
  if (!ours) return readings;
  for (const sample of samples) {
    const values: Resources = {};
    // An out-of-process compiler cache can do work outside the client meter.
    const clientOnly = ["sccache", "kache", "kache-nextest"].includes(sample.tool);
    if (
      !clientOnly &&
      sample.cpu_counter &&
      sample.cpu_counter === ours.cpu_counter &&
      typeof sample.cpu_ns === "number" &&
      Number.isFinite(sample.cpu_ns) &&
      sample.cpu_ns >= 0
    )
      values.cpuMs = sample.cpu_ns / 1e6;
    if (
      !clientOnly &&
      sample.memory &&
      sample.memory === ours.memory &&
      typeof sample.peak_bytes === "number" &&
      Number.isFinite(sample.peak_bytes) &&
      sample.peak_bytes >= 0
    )
      values.memoryMiB = sample.peak_bytes / 2 ** 20;
    if (
      typeof sample.allocated_bytes === "number" &&
      Number.isFinite(sample.allocated_bytes) &&
      sample.allocated_bytes >= 0
    )
      values.diskMiB = sample.allocated_bytes / 2 ** 20;
    readings[sample.tool] = values;
  }
  return readings;
}

function singleTrial(run: QualifiedBenchmark, step: string) {
  // Raw trials can be shown together only when they describe the displayed headline.
  if (run.trials !== 1) return [];
  const samples = (run.raw?.samples ?? []).filter((sample) => sample.step === step);
  return new Set(samples.map((sample) => sample.tool)).size === samples.length ? samples : [];
}

export function heroBenchmark(workflow: BenchmarkWorkflow, platform: BenchmarkPlatform) {
  const published = qualified.find((r) => {
    const invalid = excludedSetups(r);
    return (
      r.workflow === workflow &&
      r.platform === platform &&
      invalid &&
      invalid.length < benchmarkMatrix[workflow].length - 1
    );
  });
  const history = archived.find(
    ({ run }) =>
      run.workflow === workflow &&
      run.platform === platform &&
      (!published || run.subrosaRevision === published.subrosaRevision),
  );
  const run = published ?? history?.run;
  const excluded = run ? (excludedSetups(run) ?? []) : [];
  const host = platformNames[platform];
  const retained: RetainedPair | undefined =
    !run && workflow === "worktrees"
      ? report.retainedWorktrees?.find((entry) => platformLabel(entry.host) === host)
      : undefined;
  const samples = report.platforms.find((entry) => platformLabel(entry.name) === host)?.samples;
  const spec = workflow !== "ci" ? dailyWorkloads[workflow] : undefined;
  const daily =
    !run && !retained && spec
      ? samples?.find((row) => row[1] === spec[0] && row[2] === spec[1])
      : undefined;
  const time = readPair(daily?.[4], 1000);
  const useDaily = Boolean(time && time.cargo > 0 && time.subrosa > 0 && Number(daily?.[3]) > 0);
  const rows = rankedRows(
    workflow,
    run?.mediansMs ??
      retained?.mediansMs ??
      (useDaily && time && spec ? { subrosa: time.subrosa, [spec[2]]: time.cargo } : {}),
    excluded,
  );
  const dailyEdit =
    useDaily && workflow === "worktrees"
      ? samples?.find(
          (row) =>
            row[1] === "ripgrep worktree 2, first edit in a new worktree" && row[2] === "cargo",
        )
      : undefined;
  const editSamples = run && workflow === "worktrees" ? singleTrial(run, "first edit in B") : [];
  const editTimes = Object.fromEntries(
    editSamples.flatMap((sample) =>
      typeof sample.wall_ns === "number"
        ? [[sample.tool, Math.round(sample.wall_ns / 1e5) / 10]]
        : [],
    ),
  );
  const editRows = rankedRows(
    workflow,
    retained?.firstEdit ?? readPair(dailyEdit?.[4], 1000) ?? editTimes,
    excluded,
  );
  const resources = run
    ? sampleResources(singleTrial(run, measuredStep[workflow]))
    : (retained?.resources ?? dailyResources(daily, spec?.[2] ?? "cargo"));
  const editResources = run
    ? sampleResources(editSamples)
    : (retained?.editResources ?? dailyResources(dailyEdit, "cargo"));
  const scenario: BenchmarkScenario =
    useDaily && workflow === "parallel"
      ? "parallelDaily"
      : useDaily && workflow === "tests"
        ? "testsDaily"
        : workflow;
  const source = published
    ? release.revision
      ? "qualified"
      : "candidate"
    : history
      ? "archived"
      : retained
        ? "retained"
        : useDaily
          ? "daily"
          : "pending";
  return {
    rows,
    editRows,
    resources,
    editResources,
    excluded,
    scenario,
    source,
    pairs: run?.trials ?? retained?.pairs ?? (useDaily ? Number(daily?.[3]) : undefined),
    editPairs: run?.trials ?? retained?.pairs ?? (dailyEdit ? Number(dailyEdit[3]) : undefined),
    supporting: run
      ? benchmarkSupportingMetrics[workflow].flatMap((key: BenchmarkMetric) => {
          const value = run.supporting?.[key];
          return value === undefined ? [] : [{ key, value }];
        })
      : [],
    date: run?.raw?.unix_seconds
      ? new Date(run.raw.unix_seconds * 1000).toISOString().slice(0, 10)
      : undefined,
    projectRevision: run?.projectRevision,
    revision: run?.subrosaRevision ?? (useDaily ? report.revision : undefined),
    checks: Array.isArray(run?.raw?.checks)
      ? run.raw.checks.filter(
          (c) =>
            c &&
            typeof c.check === "string" &&
            typeof c.passed === "boolean" &&
            (c.tool === "subrosa" || c.setup === "subrosa"),
        )
      : [],
    evidence:
      history && release.tag
        ? `${site.repo}/blob/${campaign.evidenceRevision}/${history.sourcePath}`
        : undefined,
    reproduce: run && `${site.repo}/blob/${run.subrosaRevision}/${run.reproduce}`,
    method: useDaily ? "daily-workflows" : `hero-${workflow}`,
  } as const;
}

export type HeroBenchmark = ReturnType<typeof heroBenchmark>;

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
const compactNumber = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 });
export function formatHeroDuration(ms: number, runner = false, compact = false) {
  const value = runner ? ms / 60_000 : ms < 1000 ? ms : ms / 1000;
  const unit = runner ? "min" : ms < 1000 ? "ms" : "s";
  const formatter = compact || (value > 0 && value < 0.001) ? compactNumber : number;
  return `${formatter.format(value)} ${unit}`;
}

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
export function relativeTimeDifference(elapsed: number, baseline: number) {
  const change = (baseline - elapsed) / baseline;
  if (change === 0) return { direction: "equal" as const, value: "" };
  const absolute = Math.abs(change);
  // Keep rounded text from promising all of the time was saved, or erasing a small difference.
  const value = absolute < 0.001 ? "<0.1%" : change > 0.999 ? ">99.9%" : percent.format(absolute);
  return { direction: change > 0 ? ("less" as const) : ("more" as const), value };
}

// A shared zero-based scale, with ticks in readable milliseconds, seconds or runner-minutes.
export function benchmarkScale(maxMs: number, runner: boolean) {
  const divisor = runner ? 60_000 : maxMs >= 1000 ? 1000 : 1;
  const rough = maxMs / divisor / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((s) => s * magnitude >= rough) ?? 10) * magnitude;
  const intervals = Math.ceil(maxMs / divisor / step);
  return {
    max: intervals * step * divisor,
    ticks: Array.from({ length: intervals + 1 }, (_, i) => compactNumber.format(i * step)),
    unit: runner ? "min" : divisor === 1000 ? "s" : "ms",
  };
}
