import { ArrowUpRight } from "lucide-react";
import { useHydrated } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  benchmarkMatrix,
  benchmarkPlatforms,
  type BenchmarkMetric,
  type BenchmarkPlatform,
  type BenchmarkWorkflow,
} from "@/lib/hero-benchmark-results";
import {
  benchmarkToolNames,
  formatHeroDuration,
  heroBenchmark,
  platformNames,
  type HeroBenchmarkRow,
} from "@/lib/hero-benchmarks";
import { cn } from "@/lib/utils";

const BarChart = lazy(() => import("./hero-bars"));

const workloads = {
  worktrees: {
    en: [
      "Worktrees",
      "Build an unchanged revision in a second worktree",
      "Reuse a warm store across checkouts.",
    ],
    zh: ["工作树", "在第二个工作树中构建同一版本", "在多个工作树间复用已有的构建产物。"],
    project: "ripgrep 15.2.0",
  },
  parallel: {
    en: [
      "Parallel",
      "Build five changed worktrees at once",
      "Five distinct Tokio edits with the same CPU budget and a correctness check for each output.",
    ],
    zh: [
      "并行构建",
      "同时构建五个有改动的工作树",
      "在相同的 CPU 预算下构建五处不同的 Tokio 源码改动，并验证每个构建产物。",
    ],
    project: "Tokio",
  },
  tests: {
    en: [
      "Test reuse",
      "Validate a change in rustls",
      "Verify reused passes against fresh execution and confirm that changing test inputs invalidates them.",
    ],
    zh: [
      "测试复用",
      "验证 rustls 的源码改动",
      "重新执行测试以验证复用结果，并确认测试输入改动后会使旧结果失效。",
    ],
    project: "rustls",
  },
  ci: {
    en: [
      "CI",
      "Run eight test shards on fresh runners",
      "Measure build, transfer, testing, and verification together. Every required test executes.",
    ],
    zh: [
      "CI",
      "在全新的运行器上执行八个测试分片",
      "统计构建、传输、测试与验证所需的运行器时间，并执行全部必需测试。",
    ],
    project: "Nushell",
  },
} as const;

const workflowKeys = Object.keys(benchmarkMatrix) as BenchmarkWorkflow[];
const supportingLabels = {
  cpuMs: ["CPU time", "CPU 时间"],
  memoryMiB: ["Peak memory", "内存峰值"],
  firstEditMs: ["First edit", "首次修改"],
  diskMiB: ["Disk use", "磁盘占用"],
  testsExecuted: ["Tests executed", "已执行测试"],
  testsReused: ["Results reused", "复用结果"],
  compilerInvocations: ["Compiler calls", "编译器调用"],
  wallMs: ["Wall time", "实际耗时"],
  transferredMiB: ["Transferred", "传输量"],
} satisfies Record<BenchmarkMetric, readonly [string, string]>;
const rowGrid =
  "grid grid-cols-[minmax(5.5rem,1fr)_minmax(1.5rem,1.3fr)_4.75rem] items-center gap-x-2";
const rowHeight = "h-9";

function formatMetric(key: BenchmarkMetric, value: number) {
  if (key.endsWith("Ms")) return formatHeroDuration(value);
  if (key.endsWith("MiB"))
    return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })} MiB`;
  return value.toLocaleString("en-US");
}

function FallbackBars({ rows, max }: { rows: HeroBenchmarkRow[]; max: number }) {
  return rows.map(({ key, ms }) => (
    <div key={key} className={cn(rowHeight, "flex items-center")}>
      {ms !== undefined && (
        <span
          className={cn(
            "h-2.5 rounded-xs",
            key === "subrosa" ? "bg-chart-1" : "bg-muted-foreground",
          )}
          style={{ width: `${(ms / max) * 100}%` }}
        />
      )}
    </div>
  ));
}

function BenchmarkPlot({
  rows,
  chinese,
  runner,
}: {
  rows: HeroBenchmarkRow[];
  chinese: boolean;
  runner: boolean;
}) {
  const hydrated = useHydrated();
  const max = Math.max(0, ...rows.map(({ ms }) => ms ?? 0));
  const fallback = <FallbackBars rows={rows} max={max} />;
  return (
    <div className="relative">
      <dl aria-label={chinese ? "基准测试结果" : "Benchmark results"}>
        {rows.map(({ key, ms }) => (
          <div key={key} className={cn(rowGrid, rowHeight)}>
            <dt className="leading-tight">{benchmarkToolNames[key]}</dt>
            <dd className="col-start-3 text-right">
              {ms === undefined ? (
                <span className="text-muted-foreground">{chinese ? "待测" : "Pending"}</span>
              ) : (
                <span
                  className={cn(
                    "font-mono tabular-nums",
                    key === "subrosa" && "font-semibold text-brand-text",
                  )}
                >
                  {formatHeroDuration(ms, runner)}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {max > 0 && (
        <div className={cn(rowGrid, "pointer-events-none absolute inset-0")} aria-hidden>
          <div className="col-start-2 h-full min-w-0">
            {hydrated ? (
              <Suspense fallback={fallback}>
                <BarChart rows={rows} max={max} />
              </Suspense>
            ) : (
              fallback
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BenchmarkPanel({
  workflow,
  platform,
  chinese,
}: {
  workflow: BenchmarkWorkflow;
  platform: BenchmarkPlatform;
  chinese: boolean;
}) {
  const panel = workloads[workflow];
  const [, title, setup] = panel[chinese ? "zh" : "en"];
  const {
    rows,
    pairs,
    firstEdit,
    verified,
    projectRevision,
    revision,
    comparison,
    supporting,
    github,
  } = heroBenchmark(workflow, platform);
  const runner = workflow === "ci";
  const unit = runner
    ? chinese
      ? "运行器总分钟数"
      : "Total runner-minutes"
    : chinese
      ? "耗时"
      : "Elapsed time";
  const status = pairs
    ? verified
      ? chinese
        ? `${pairs} 组配对试验的中位数`
        : `Median of ${pairs} paired trials`
      : chinese
        ? `保留数据 · ${pairs} 组配对试验`
        : `Retained · ${pairs} paired ${pairs === 1 ? "trial" : "trials"}`
    : chinese
      ? "等待验证测量"
      : "Qualification pending";
  const firstEditNote =
    firstEdit &&
    (chinese
      ? `首次修改后，Cargo 用时 ${formatHeroDuration(firstEdit.cargo)}。`
      : `Cargo took ${formatHeroDuration(firstEdit.cargo)} on the first edit.`);
  const methodology = `${chinese ? "/zh" : ""}/docs/benchmarks/methodology#hero-${workflow}`;
  return (
    <TabsContent value={workflow} className="min-w-0">
      <div className="flex flex-col gap-3 py-4">
        <CardHeader>
          <CardTitle>
            <h2>{title}</h2>
          </CardTitle>
          <CardDescription>
            {panel.project} · {unit} · {status}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {comparison && (
            <p className="font-medium">
              {comparison.ratio > 1
                ? chinese
                  ? `Subrosa 耗时为 ${benchmarkToolNames[comparison.baseline]} 的 ${(100 / comparison.ratio).toFixed(1)}%。`
                  : `Subrosa used ${(100 / comparison.ratio).toFixed(1)}% of ${benchmarkToolNames[comparison.baseline]}’s time.`
                : chinese
                  ? `${benchmarkToolNames[comparison.baseline]} 的耗时最低。`
                  : `${benchmarkToolNames[comparison.baseline]} posted the lowest time.`}
            </p>
          )}
          <BenchmarkPlot rows={rows} runner={runner} chinese={chinese} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-xs bg-chart-1" />
              Subrosa
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-xs bg-muted-foreground" />
              {chinese ? "对比工具" : "Baselines"}
            </span>
            <span className="ms-auto">{chinese ? "越短越好" : "Shorter is better"}</span>
          </div>
        </CardContent>
      </div>
      <CardFooter className="flex-col items-start gap-1.5">
        {supporting.length > 0 && (
          <div className="mb-2 flex w-full flex-col gap-1.5">
            <p className="text-muted-foreground">
              {chinese ? "Subrosa 的测量结果" : "Subrosa measurements"}
            </p>
            <dl className="grid grid-cols-3 gap-2">
              {supporting.map(({ key, value }) => (
                <div key={key}>
                  <dt className="text-muted-foreground">
                    {supportingLabels[key][chinese ? 1 : 0]}
                  </dt>
                  <dd className="font-mono tabular-nums">{formatMetric(key, value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <p className="text-muted-foreground">
          {setup}
          {firstEditNote && <> {firstEditNote}</>}
        </p>
        {(projectRevision || revision) && (
          <p className="text-muted-foreground">
            {projectRevision && (
              <>
                {panel.project} <code title={projectRevision}>{projectRevision.slice(0, 8)}</code>{" "}
                ·{" "}
              </>
            )}
            Subrosa <code title={revision}>{revision?.slice(0, 8)}</code>
          </p>
        )}
        <a
          href={github ?? methodology}
          className={cn(buttonVariants({ variant: "link" }), "min-h-8 px-0")}
        >
          {pairs
            ? chinese
              ? "复现方法"
              : "Reproduce"
            : chinese
              ? "测试方案"
              : "Benchmark protocol"}
          <ArrowUpRight data-icon="inline-end" aria-hidden />
        </a>
      </CardFooter>
    </TabsContent>
  );
}

export function HeroBenchmarkCard({ chinese = false }: { chinese?: boolean }) {
  const [platform, setPlatform] = useState<BenchmarkPlatform>("linux-arm64");
  return (
    <Card className="w-full min-w-0 gap-0 py-0">
      <Tabs defaultValue="worktrees" className="min-w-0 gap-0">
        <TabsList
          aria-label={chinese ? "基准测试项目" : "Benchmark workload"}
          variant="line"
          className="grid w-full grid-cols-4 gap-0 px-2"
        >
          {workflowKeys.map((workflow) => (
            <TabsTrigger key={workflow} value={workflow} className="min-h-8">
              {workloads[workflow][chinese ? "zh" : "en"][0]}
            </TabsTrigger>
          ))}
        </TabsList>
        <Separator />
        <ToggleGroup
          aria-label={chinese ? "主机平台" : "Host platform"}
          size="sm"
          variant="outline"
          className="grid w-full grid-cols-2 gap-1.5 px-4 pt-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
          value={[platform]}
          onValueChange={(values) => {
            const selected = benchmarkPlatforms.find((host) => host === values[0]);
            if (selected) setPlatform(selected);
          }}
        >
          {benchmarkPlatforms.map((host) => (
            <ToggleGroupItem key={host} value={host} className="min-h-8">
              {platformNames[host]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {workflowKeys.map((workflow) => (
          <BenchmarkPanel
            key={workflow}
            workflow={workflow}
            platform={platform}
            chinese={chinese}
          />
        ))}
      </Tabs>
    </Card>
  );
}
