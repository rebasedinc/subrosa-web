import { useI18n } from "fumadocs-ui/contexts/i18n";
import { LabelList } from "recharts";
import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";
import type { ChartConfig } from "@/components/evilcharts/ui/recharts-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BenchmarkRun } from "@/lib/benchmark-runs/types";

const pairedSeries = {
  subrosa: {
    label: "Subrosa",
    colors: { light: ["var(--chart-1)"], dark: ["var(--chart-1)"] },
  },
  cargo: {
    label: "Cargo",
    colors: { light: ["var(--chart-cargo)"], dark: ["var(--chart-cargo)"] },
  },
} satisfies ChartConfig;

type Timing = { host: string; cargoMs: number; subrosaMs: number };
type Workflow = "concurrent" | "secondWorktree" | "firstEdit" | "docs";
type Series = { label: string; subrosa?: number; cargo?: number };

const chartText = {
  en: {
    concurrent: "Time until all five requests finished",
    secondWorktree: "Time to build an unchanged revision in a second worktree",
    firstEdit: "Time to build after the first edit in a new worktree",
    docs: "Time to rebuild documentation after an edit",
    binary: "Uncompressed executable size on disk",
    time: "Elapsed time in seconds · Shorter is better",
    size: "Executable size in MiB · Shorter is smaller",
    ratio: "Ratio of Cargo time to Subrosa time, by host",
    cold: "Five concurrent cold builds",
    warm: "Second worktree on Linux x64",
    docsLead: "Faster docs rebuilds with Subrosa",
    measured: "Of the hosts measured in this report",
    command: "See exact values and raw samples",
  },
  zh: {
    concurrent: "五个请求全部完成所需的时间",
    secondWorktree: "在第二个工作树中构建同一版本所需的时间",
    firstEdit: "在新工作树中首次修改后构建所需的时间",
    docs: "修改后重新构建文档所需的时间",
    binary: "未压缩的可执行文件大小",
    time: "横轴为耗时（秒），越短越好",
    size: "横轴为可执行文件大小（MiB），越短越小",
    ratio: "各平台上 Cargo 耗时与 Subrosa 耗时的比值",
    cold: "五个并发冷构建",
    warm: "Linux x64 的第二个工作树",
    docsLead: "Subrosa 文档重建耗时较短",
    measured: "占本报告所测平台的比例",
    command: "查看精确数值与原始样本",
  },
};

function useChinese() {
  return useI18n().locale === "zh";
}

function formatSeconds(value: number) {
  if (value < 1) return `${Math.round(value * 1_000)} ms`;
  return `${value.toFixed(2)} s`;
}

function gapRows(run: BenchmarkRun, workflow: Workflow): readonly Timing[] {
  if (workflow === "docs") return run.docsRebuildRuns;
  return run.workflowHosts.map(({ host, ...measurements }) => ({
    host,
    ...measurements[workflow],
  }));
}

export function BenchmarkHighlights({ run }: { run: BenchmarkRun }) {
  const chinese = useChinese();
  const t = chartText[chinese ? "zh" : "en"];
  const ratios = run.workflowHosts.map(({ concurrent }) => concurrent.ratio);
  const reuse = run.workflowHosts.find(({ slug }) => slug === "linux-x64")?.secondWorktree;
  const docsWins = run.docsRebuildRuns.filter(
    ({ cargoMs, subrosaMs }) => subrosaMs < cargoMs,
  ).length;
  const shots = run.workflowHosts.filter(({ concurrent }) => concurrent.pairs === 1).length;
  const firstShots = chinese
    ? `${run.workflowHosts.length} 个平台 · ${shots} 个平台各测一组`
    : `${run.workflowHosts.length} hosts · ${shots} with one paired trial`;
  return (
    <div className="not-prose my-5 grid min-w-0 gap-2 sm:grid-cols-3">
      <Takeaway
        headline={`${Math.min(...ratios).toFixed(2)}–${Math.max(...ratios).toFixed(2)}×`}
        title={t.cold}
        detail={t.ratio}
        note={firstShots}
        href="#five-concurrent-builds"
      />
      {reuse && (
        <Takeaway
          headline={formatSeconds(reuse.subrosaMs / 1000)}
          title={t.warm}
          detail={
            chinese
              ? `Cargo 耗时 ${formatSeconds(reuse.cargoMs / 1000)}`
              : `Cargo took ${formatSeconds(reuse.cargoMs / 1000)}`
          }
          note={chinese ? `${reuse.pairs} 组配对试验` : `${reuse.pairs} paired trials`}
          href="#subrosa-vs-cargo-cache"
        />
      )}
      <Takeaway
        headline={`${docsWins}/${run.docsRebuildRuns.length}`}
        title={t.docsLead}
        detail={t.measured}
        note={chinese ? "较慢的结果也列在下方" : "Slower results shown below"}
        href="#documentation-rebuilds"
      />
    </div>
  );
}

function Takeaway({
  headline,
  title,
  detail,
  note,
  href,
}: {
  headline: string;
  title: string;
  detail: string;
  note: string;
  href: string;
}) {
  return (
    <Card
      size="sm"
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:flex sm:items-stretch sm:px-0"
    >
      <CardHeader className="px-0 sm:px-3">
        <CardTitle>
          <a className="rounded-sm hover:underline" href={href}>
            {title}
          </a>
        </CardTitle>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
      <CardContent className="max-w-30 px-0 text-right sm:max-w-none sm:px-3 sm:text-left">
        <div className="text-xl leading-none font-semibold tracking-tight text-brand-text tabular-nums sm:text-2xl lg:text-3xl">
          {headline}
        </div>
        <div className="mt-1.5 text-xs leading-snug text-muted-foreground">{note}</div>
      </CardContent>
    </Card>
  );
}

export function ComparisonChart({
  data,
  title,
  caption,
  unit,
  binary = false,
  labelWidth,
}: {
  data: Series[];
  title: string;
  caption: string;
  unit: "s" | "MiB";
  binary?: boolean;
  labelWidth?: number;
}) {
  const chinese = useChinese();
  const config = pairedSeries;
  const format = (value: unknown) => {
    if (typeof value !== "number") return "";
    return unit === "s" ? formatSeconds(value) : `${value.toFixed(2)} MiB`;
  };
  return (
    <figure className="not-prose my-4 min-w-0 rounded-xl border border-border bg-card p-3.5 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {!binary && (
          <div
            className="flex gap-4 text-xs text-muted-foreground"
            aria-label={chinese ? "图例" : "Chart legend"}
          >
            {Object.entries(config).map(([key, entry]) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-xs"
                  style={{ backgroundColor: entry.colors.light[0] }}
                />
                {entry.label}
              </span>
            ))}
          </div>
        )}
      </div>
      <EvilBarChart
        config={config}
        data={data}
        layout="horizontal"
        animationType="none"
        barGap={3}
        barRadius={2}
        className="mt-2 aspect-auto h-63 [&_.recharts-cartesian-axis-tick_text]:fill-foreground/70"
        chartProps={{
          margin: { top: 4, right: 66, bottom: 0, left: 0 },
          barSize: binary ? 15 : 12,
          title,
        }}
      >
        <EvilBarChart.Grid strokeDasharray="2 4" />
        <EvilBarChart.XAxis
          domain={[0, "auto"]}
          tickCount={5}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
        />
        <EvilBarChart.YAxis
          dataKey="label"
          width={labelWidth ?? (binary ? 91 : 75)}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickMargin={5}
          interval={0}
        />
        <EvilBarChart.Tooltip />
        {Object.keys(config).map((key) => (
          <EvilBarChart.Bar
            key={key}
            dataKey={key}
            barProps={{
              children: (
                <LabelList
                  dataKey={key}
                  position="right"
                  offset={5}
                  fill="var(--foreground)"
                  fontSize={10}
                  formatter={format}
                />
              ),
            }}
          />
        ))}
      </EvilBarChart>
      <figcaption className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

export function TimingChart({ run, workflow }: { run: BenchmarkRun; workflow: Workflow }) {
  const chinese = useChinese();
  const t = chartText[chinese ? "zh" : "en"];
  const rows = gapRows(run, workflow);
  const samples = rows.map((row) => ({
    label: row.host,
    cargo: row.cargoMs / 1000,
    subrosa: row.subrosaMs / 1000,
  }));
  return <ComparisonChart data={samples} unit="s" title={t[workflow]} caption={t.time} />;
}

export function TimingSummary({
  run,
  workflow,
}: {
  run: BenchmarkRun;
  workflow: "firstEdit" | "docs";
}) {
  const chinese = useChinese();
  const rows = gapRows(run, workflow);
  const cargoLeads = rows.filter(({ cargoMs, subrosaMs }) => cargoMs < subrosaMs);
  const subrosaLeads = rows.filter(({ cargoMs, subrosaMs }) => subrosaMs < cargoMs);
  const names = (group: readonly Timing[]) =>
    new Intl.ListFormat(chinese ? "zh-Hans" : "en").format(group.map(({ host }) => host));
  return (
    <p>
      {cargoLeads.length > 0 &&
        (chinese
          ? `Cargo 耗时较短的平台：${names(cargoLeads)}。`
          : `Cargo was quicker on ${names(cargoLeads)}. `)}
      {subrosaLeads.length > 0 &&
        (chinese
          ? `Subrosa 耗时较短的平台：${names(subrosaLeads)}。`
          : `Subrosa was quicker on ${names(subrosaLeads)}.`)}
      {cargoLeads.length + subrosaLeads.length === 0 &&
        (chinese ? "各平台的测量耗时相同。" : "Times were tied on the measured hosts.")}
    </p>
  );
}

export function FootprintChart({ run }: { run: BenchmarkRun }) {
  const chinese = useChinese();
  const t = chartText[chinese ? "zh" : "en"];
  const data = run.binaryFootprint
    .filter(({ tool }) => tool === "Subrosa" || tool.startsWith("Cargo"))
    .map(({ tool, bytes }) => ({
      label: tool.replace(" + Nextest + cargo-llvm-cov", chinese ? " + 两款插件" : " + 2 plugins"),
      [tool === "Subrosa" ? "subrosa" : "cargo"]: bytes / 1024 ** 2,
    }));
  return <ComparisonChart data={data} title={t.binary} caption={t.size} unit="MiB" binary />;
}

export function ExactResults({ children }: { children: React.ReactNode }) {
  const t = chartText[useChinese() ? "zh" : "en"];
  return (
    <details className="not-prose my-4 min-w-0 rounded-lg border border-border px-3">
      <summary className="cursor-pointer rounded-sm py-2.5 text-sm text-muted-foreground hover:text-foreground">
        {t.command}
      </summary>
      {children}
    </details>
  );
}
