export const benchmarkPlatforms = [
  "macos-arm64",
  "linux-x64",
  "linux-arm64",
  "windows-x64",
] as const;

export const benchmarkMatrix = {
  worktrees: ["subrosa", "cargo", "sccache", "kache", "mbx", "mitts"],
  parallel: ["subrosa", "cargo-isolated", "cargo-shared", "mitts", "mbx"],
  tests: ["subrosa", "cargo-test", "nextest", "kache-nextest"],
  ci: ["subrosa", "cargo-matrix", "rust-cache", "nextest-archive"],
} as const;

export const benchmarkProjectRevisions = {
  worktrees: "e89fff89ac9af12e8d4ce9d5fd07beb408ca730f",
  parallel: "75fef53d0a8590c2d1dbb63672aa7b7d1ef51155",
  tests: "caa8b108a545eebbb9e7425a501660f464389a82",
  ci: "b56fc29d3016e641754765244b5ba3f9cc504671",
} as const;

export const benchmarkSupportingMetrics = {
  worktrees: ["cpuMs", "memoryMiB", "firstEditMs"],
  parallel: ["cpuMs", "memoryMiB", "diskMiB"],
  tests: ["testsExecuted", "testsReused", "compilerInvocations"],
  ci: ["wallMs", "transferredMiB", "testsExecuted"],
} as const;

export type BenchmarkWorkflow = keyof typeof benchmarkMatrix;
export type BenchmarkPlatform = (typeof benchmarkPlatforms)[number];
export type BenchmarkTool = (typeof benchmarkMatrix)[BenchmarkWorkflow][number];
export type BenchmarkMetric = (typeof benchmarkSupportingMetrics)[BenchmarkWorkflow][number];
export type BenchmarkSample = {
  tool: BenchmarkTool;
  step: string;
  wall_ns?: number;
  cpu_ns?: number | null;
  cpu_counter?: string;
  peak_bytes?: number | null;
  memory?: string;
  allocated_bytes?: number;
};
export type QualifiedBenchmark = {
  workflow: BenchmarkWorkflow;
  platform: BenchmarkPlatform;
  projectRevision: string;
  subrosaRevision: string;
  trials: number;
  verified: true;
  reproduce: string;
  mediansMs: Record<string, number>;
  supporting?: Partial<Record<BenchmarkMetric, number>>;
  invalid?: BenchmarkTool[];
  raw?: {
    invalid?: BenchmarkTool[];
    samples?: BenchmarkSample[];
    checks?: { tool?: string; setup?: string; check: string; passed: boolean }[];
    unix_seconds?: number;
  };
};

// verified covers Subrosa. Each competing setup has its own correctness checks.
export function excludedSetups(run: QualifiedBenchmark) {
  if (run.invalid === undefined && run.raw?.invalid === undefined) return;
  return [...new Set([...(run.invalid ?? []), ...(run.raw?.invalid ?? [])])];
}

const fullRevision = /^[a-f0-9]{40}$/;

export function qualifiedHeroBenchmarks(
  input: unknown,
  releaseRevision: string,
  archive = false,
): QualifiedBenchmark[] {
  if (!Array.isArray(input)) throw new Error("Hero benchmarks must be an array");
  const seen = new Set<string>();
  for (const run of input) {
    const key = `${run?.workflow}/${run?.platform}`;
    if (
      !run ||
      !Object.hasOwn(benchmarkMatrix, run.workflow) ||
      !benchmarkPlatforms.includes(run.platform) ||
      seen.has(key) ||
      run.projectRevision !== benchmarkProjectRevisions[run.workflow as BenchmarkWorkflow] ||
      !fullRevision.test(run.subrosaRevision) ||
      run.subrosaRevision !== releaseRevision ||
      !Number.isSafeInteger(run.trials) ||
      run.trials < 1 ||
      run.verified !== true ||
      typeof run.reproduce !== "string" ||
      !/^bench(?:es|marks)\/(?:[\w-]+\/)*[\w-]+\.md(?:#[\w-]+)?$/.test(run.reproduce) ||
      !run.mediansMs ||
      typeof run.mediansMs !== "object"
    ) {
      throw new Error(`Invalid hero benchmark ${key}`);
    }

    const current = benchmarkMatrix[run.workflow as BenchmarkWorkflow];
    const tools =
      archive && Object.keys(run.mediansMs).length === 4 ? current.slice(0, 4) : current;
    for (const invalid of [run.invalid, run.raw?.invalid]) {
      if (
        invalid !== undefined &&
        (!Array.isArray(invalid) ||
          invalid.some(
            (tool) => tool === "subrosa" || !(tools as readonly string[]).includes(tool),
          ))
      )
        throw new Error(`Invalid comparison checks for ${key}`);
    }
    if (
      run.raw?.samples !== undefined &&
      (!Array.isArray(run.raw.samples) ||
        run.raw.samples.some(
          (sample: BenchmarkSample) =>
            !sample ||
            typeof sample.step !== "string" ||
            !(tools as readonly string[]).includes(sample.tool),
        ))
    )
      throw new Error(`Invalid samples for ${key}`);
    if (
      Object.keys(run.mediansMs).length !== tools.length ||
      tools.some((tool) => !Number.isFinite(run.mediansMs[tool]) || run.mediansMs[tool] <= 0)
    ) {
      throw new Error(`Expected one positive median for each setup of ${key}`);
    }
    const metrics = benchmarkSupportingMetrics[run.workflow as BenchmarkWorkflow];
    if (
      run.supporting !== undefined &&
      (!run.supporting ||
        typeof run.supporting !== "object" ||
        Object.entries(run.supporting).some(
          ([metric, value]) =>
            !(metrics as readonly string[]).includes(metric) ||
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0,
        ))
    ) {
      throw new Error(`Invalid supporting metrics for ${key}`);
    }
    seen.add(key);
  }
  return input;
}
