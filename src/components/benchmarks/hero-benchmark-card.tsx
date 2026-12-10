import {
  ArrowUpRight,
  ArrowLeftRight,
  Box,
  ChartNoAxesColumnIncreasing,
  CheckCheck,
  ChevronDown,
  CircuitBoard,
  Clock3,
  Cpu,
  GitFork,
  Layers2,
  Package,
  Split,
  TestTubeDiagonal,
} from "lucide-react";
import { useId, useState } from "react";
import report from "../../../content/benchmark-report.json";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  benchmarkMatrix,
  benchmarkPlatforms,
  type BenchmarkMetric,
  type BenchmarkPlatform,
  type BenchmarkTool,
  type BenchmarkWorkflow,
} from "@/lib/hero-benchmark-results";
import {
  benchmarkToolLabel,
  formatHeroDuration,
  heroBenchmark,
  relativeTimeDifference,
  type BenchmarkScenario,
  type HeroBenchmark,
} from "@/lib/hero-benchmarks";
import { platformNames } from "@/lib/platforms";
import { BenchmarkPlot } from "./hero-benchmark-plot";
import { ResourceComparison } from "./hero-benchmark-resources";
import { WorkflowDiagram } from "./workflow-diagram";
import { BunBenchmarkPanel } from "./bun-benchmark-panel";

type CardTab = BenchmarkWorkflow | "cargo-fit";
const workflows = {
  parallel: { label: ["Parallel", "并行构建"], icon: Layers2 },
  worktrees: { label: ["Worktrees", "工作树"], icon: GitFork },
  tests: { label: ["Test reuse", "测试复用"], icon: TestTubeDiagonal },
  ci: { label: ["CI", "CI"], icon: Split },
  "cargo-fit": { label: ["Cargo fit", "Cargo 兼容"], icon: ArrowLeftRight },
} as const;
const workflowKeys = Object.keys(workflows) as CardTab[];

const scenarios = {
  worktrees: {
    project: "ripgrep 15.2.0",
    title: ["Build a second worktree", "构建第二个工作树"],
    setup: [
      "Same revision, empty target directory, warm build store.",
      "同一源码版本，新的空目标目录，已预热的构建存储。",
    ],
  },
  parallel: {
    project: "Tokio 1.53.1",
    title: ["Build five worktrees in parallel", "并行构建五个工作树"],
    setup: [
      "Five distinct edits share one CPU budget. Each build output is checked.",
      "五处不同的修改共用一份 CPU 预算，逐一验证构建产物。",
    ],
  },
  parallelDaily: {
    project: "ripgrep",
    title: ["Finish five concurrent builds", "完成五个并发构建"],
    setup: [
      "Five cold build requests. Cargo uses separate targets. Subrosa shares a store.",
      "五个冷构建请求。Cargo 使用独立的目标目录，Subrosa 共享一份存储。",
    ],
  },
  tests: {
    project: "rustls 0.23.48",
    title: ["Validate a source edit", "验证源码修改"],
    setup: [
      "Time the edited suite and check reused passes against a fresh execution.",
      "记录修改后测试套件的耗时，并通过重新执行核对复用的测试结果。",
    ],
  },
  testsDaily: {
    project: "semver",
    title: ["Rerun an unchanged test suite", "再次运行未改动的测试套件"],
    setup: [
      "A warm second test run of the same checkout, with test reuse enabled.",
      "在同一个工作目录中再次运行测试，使用已预热的缓存并启用测试结果复用。",
    ],
  },
  ci: {
    project: "Bevy 0.19.1",
    title: ["Run engine CI on two shards", "在两个分片上运行引擎 CI"],
    setup: [
      "Check and test all 89 workspace packages. Count setup, transfer, tests and verification.",
      "检查并测试全部 89 个工作区包，计入准备、传输、测试和验证的用时。",
    ],
  },
} as const satisfies Record<
  BenchmarkScenario,
  { project: string; title: readonly string[]; setup: readonly string[] }
>;

const metricNames = {
  cpuMs: ["CPU time", "CPU 时间"],
  memoryMiB: ["Peak memory", "内存峰值"],
  firstEditMs: ["First edit", "首次修改"],
  diskMiB: ["Disk use", "磁盘占用"],
  testsExecuted: ["Tests executed", "执行的测试"],
  testsReused: ["Passes reused", "复用的测试结果"],
  compilerInvocations: ["Compiler calls", "编译器调用"],
  wallMs: ["Wall time", "实际耗时"],
  transferredMiB: ["Transferred", "传输量"],
} satisfies Record<BenchmarkMetric, string[]>;

function runStatus(result: HeroBenchmark, chinese: boolean) {
  const { pairs, source } = result;
  if (!pairs) return chinese ? "等待测量结果" : "Awaiting measurements";
  const labels = {
    qualified: ["Verified", "已验证"],
    candidate: ["Candidate", "候选数据"],
    retained: ["Retained", "保留数据"],
    archived: ["Archived run", "历史实测"],
    daily: ["Daily run", "日常测量"],
    pending: ["Pending", "待测"],
  };
  if (pairs === 1)
    return chinese ? `${labels[source][1]} · 1 组配对试验` : `${labels[source][0]} · 1 trial`;
  return chinese
    ? `${labels[source][1]} · ${pairs} 组配对试验的中位数`
    : `${labels[source][0]} · ${pairs}-pair median`;
}

function RunDetails({
  result,
  workflow,
  platform,
  chinese,
}: {
  result: HeroBenchmark;
  workflow: BenchmarkWorkflow;
  platform: BenchmarkPlatform;
  chinese: boolean;
}) {
  const title = useId();
  const lang = chinese ? 1 : 0;
  const docs = `${chinese ? "/zh" : ""}/docs/benchmarks/methodology`;
  const missing = benchmarkMatrix[workflow].filter(
    (key) => !result.excluded.includes(key) && !result.rows.some((row) => row.key === key),
  );
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="sm" className="bench-details-trigger" />}
      >
        {chinese ? "运行详情" : "Run details"}
        <ChevronDown data-icon="inline-end" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="top"
        sideOffset={8}
        aria-labelledby={title}
        className="bench-details"
      >
        <div>
          <h4 id={title}>
            {scenarios[result.scenario].project} · {platformNames[platform]}
          </h4>
          <p>
            {runStatus(result, chinese)}
            {result.date && ` · ${result.date}`}
          </p>
          <p>{scenarios[result.scenario].setup[lang]}</p>
        </div>
        {result.supporting.length > 0 && (
          <dl
            className="bench-detail-metrics"
            aria-label={chinese ? "Subrosa 测量结果" : "Subrosa measurements"}
          >
            {result.supporting.map(({ key, value }) => (
              <div key={key}>
                <dt>Subrosa · {metricNames[key][lang]}</dt>
                <dd>
                  {key.endsWith("Ms")
                    ? formatHeroDuration(value)
                    : `${value.toLocaleString(chinese ? "zh-CN" : "en-US")}${key.endsWith("MiB") ? " MiB" : ""}`}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {result.excluded.length > 0 && (
          <p>
            <strong>{chinese ? "产物校验未通过" : "Failed output checks"}</strong>
            {" · "}
            {result.excluded.map((key) => benchmarkToolLabel(key, chinese)).join(", ")}
            {result.source === "archived" &&
              result.scenario === "parallel" &&
              (chinese
                ? "。五个工作树中有四个收到了其他修改的编译器警告。"
                : ". Four of five worktrees received another edit’s compiler warning.")}
          </p>
        )}
        {result.scenario === "parallelDaily" || result.scenario === "testsDaily" ? (
          <p>
            {chinese
              ? "此处展示日常工作负载。发版方案将测量"
              : "This is the daily workload. The release protocol measures "}
            {scenarios[workflow].project}
            {chinese ? "。" : "."}
          </p>
        ) : (
          missing.length > 0 && (
            <p>
              {chinese ? "此运行尚无以下工具的数据：" : "Unmeasured in this run · "}
              {missing.map((key) => benchmarkToolLabel(key, chinese)).join(", ")}
            </p>
          )
        )}
        {result.checks.length > 0 && (
          <details className="bench-checks">
            <summary>{chinese ? "产物校验记录" : "Recorded output checks"}</summary>
            <ul>
              {result.checks.map((c, index) => (
                <li key={index}>{c.check}</li>
              ))}
            </ul>
          </details>
        )}
        <p className="bench-revision">
          {result.revision ? (
            <>
              sr <code title={result.revision}>{result.revision.slice(0, 8)}</code>
            </>
          ) : (
            <>
              {chinese ? "报告" : "Report"} · {report.date}
            </>
          )}
          {result.projectRevision && (
            <>
              {" "}
              · {scenarios[result.scenario].project}{" "}
              <code title={result.projectRevision}>{result.projectRevision.slice(0, 8)}</code>
            </>
          )}
        </p>
        <Separator />
        <div className="bench-detail-links">
          <a
            href={
              result.source === "archived"
                ? `${docs}#${result.method}`
                : (result.reproduce ?? `${docs}#${result.method}`)
            }
          >
            {chinese ? "复现方法" : "Reproduce run"} <ArrowUpRight />
          </a>
          {result.evidence && (
            <a href={result.evidence}>
              {chinese ? "实验记录" : "Source record"} <ArrowUpRight />
            </a>
          )}
          <a href="/benchmark-data.json">
            {chinese ? "原始数据" : "Report JSON"} <ArrowUpRight />
          </a>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ProtocolPreview({ workflow, chinese }: { workflow: BenchmarkWorkflow; chinese: boolean }) {
  const steps = [
    { icon: Box, en: "Build", zh: "构建" },
    { icon: Package, en: "Transfer", zh: "传输" },
    { icon: Split, en: "Shard tests", zh: "分片测试" },
    { icon: CheckCheck, en: "Verify", zh: "验证" },
  ];
  return (
    <div className="bench-protocol">
      <div className="bench-pending-title">
        <Clock3 aria-hidden />
        <strong>{chinese ? "等待测量结果" : "Awaiting measurements"}</strong>
      </div>
      {workflow === "ci" && (
        <ol
          className="bench-stages"
          aria-label={chinese ? "计入运行器用时的步骤" : "Stages included in runner time"}
        >
          {steps.map(({ icon: Icon, en, zh }) => (
            <li key={en}>
              <Icon aria-hidden />
              <span>{chinese ? zh : en}</span>
            </li>
          ))}
        </ol>
      )}
      <p>
        <span>{chinese ? "计划对比" : "Planned comparison"}</span>
        {benchmarkMatrix[workflow].map((tool) => benchmarkToolLabel(tool, chinese)).join(" · ")}
      </p>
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
  const result = heroBenchmark(workflow, platform);
  const scenario = scenarios[result.scenario];
  const [compareWith, setCompareWith] = useState<BenchmarkTool>();
  const [firstEdit, setFirstEdit] = useState(false);
  const hasControl =
    result.editRows.some((row) => row.key === "subrosa") && result.editRows.length > 1;
  const editing = hasControl && firstEdit;
  const rows = editing ? result.editRows : result.rows;
  const baselines = rows.filter((row) => row.key !== "subrosa");
  const baseline = baselines.find((row) => row.key === compareWith) ?? baselines[0];
  const subrosa = rows.find((row) => row.key === "subrosa");
  const runner = workflow === "ci";
  const lang = chinese ? 1 : 0;
  const methodology = `${chinese ? "/zh" : ""}/docs/benchmarks/methodology#hero-${workflow}`;
  const measured = subrosa && baseline;
  const change = measured && relativeTimeDifference(subrosa.ms, baseline.ms);
  const changeLabels = {
    less: ["less time", "用时减少"],
    more: ["more time", "用时增加"],
    equal: ["Equal time", "用时相同"],
  };
  const [amount, unit] = subrosa ? formatHeroDuration(subrosa.ms, runner, true).split(" ") : [];

  const phaseControl = hasControl ? (
    <ToggleGroup
      className="bench-phases"
      aria-label={chinese ? "构建阶段" : "Build phase"}
      value={[editing ? "edit" : "tree"]}
      onValueChange={([phase]) => {
        if (phase) setFirstEdit(phase === "edit");
      }}
    >
      <ToggleGroupItem value="tree">{chinese ? "新工作树" : "Fresh tree"}</ToggleGroupItem>
      <ToggleGroupItem value="edit">{chinese ? "首次修改" : "First edit"}</ToggleGroupItem>
    </ToggleGroup>
  ) : undefined;
  return (
    <>
      <CardContent className="bench-content">
        <div className="bench-context">
          <div className="bench-context-copy">
            <span className="bench-project">
              <Package aria-hidden />
              {scenario.project}
              {workflow === "ci" && (
                <span className="bench-condition">
                  {chinese ? "· 89 个工作区包" : "· 89 workspace packages"}
                </span>
              )}
              {result.scenario === "parallel" && (
                <span className="bench-condition">
                  {chinese ? "· 五处不同修改" : "· five distinct edits"}
                </span>
              )}
              {workflow === "worktrees" && (
                <span className="bench-condition">{chinese ? "· 已预热存储" : "· warm store"}</span>
              )}
            </span>
            <h3>
              {editing
                ? chinese
                  ? "构建第一次源码修改"
                  : "Build the first source edit"
                : scenario.title[lang]}
            </h3>
            {workflow === "tests" && result.supporting.some(({ key }) => key === "testsReused") && (
              <p className="bench-test-proof">
                <CheckCheck aria-hidden />
                {result.supporting
                  .filter(({ key }) => key === "testsExecuted" || key === "testsReused")
                  .map(({ key, value }) =>
                    chinese
                      ? `${metricNames[key][1]} ${value}`
                      : `${value} ${key === "testsReused" ? "passes reused" : "tests executed"}`,
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
          <WorkflowDiagram
            workflow={workflow}
            changedTests={result.scenario === "tests"}
            chinese={chinese}
          />
        </div>
        {measured && change ? (
          <>
            <div className="bench-readouts">
              <div className="bench-primary">
                <span className="bench-measure-label">
                  <i className="bench-solid-key" aria-hidden />
                  {runner ? (chinese ? "Subrosa 运行器总用时" : "Subrosa runner time") : "Subrosa"}
                </span>
                <strong className="bench-number">
                  {amount}
                  <small>{unit}</small>
                </strong>
              </div>
              <div className="bench-baseline">
                <div className="bench-relative">
                  <i className="bench-baseline-key" aria-hidden />
                  <span>
                    {chinese ? "对比 " : "vs "}
                    {benchmarkToolLabel(baseline.key, chinese)}
                  </span>
                </div>
                <strong aria-live="polite" aria-atomic="true">
                  {change.value}
                  {change.value ? (
                    <small>{changeLabels[change.direction][lang]}</small>
                  ) : (
                    changeLabels.equal[lang]
                  )}
                </strong>
              </div>
            </div>
            <BenchmarkPlot
              rows={rows}
              phaseControl={phaseControl}
              subrosa={subrosa}
              baseline={baseline}
              onCompare={setCompareWith}
              runner={runner}
              chinese={chinese}
            />
            <ResourceComparison
              readings={editing ? result.editResources : result.resources}
              baselines={baselines}
              selected={baseline.key}
              chinese={chinese}
            />
          </>
        ) : (
          <ProtocolPreview workflow={workflow} chinese={chinese} />
        )}
      </CardContent>
      <CardFooter className="bench-footer">
        <span className="bench-provenance">
          <CircuitBoard aria-hidden />
          {measured
            ? runStatus(editing ? { ...result, pairs: result.editPairs } : result, chinese)
            : chinese
              ? "基准测试方案"
              : "Benchmark protocol"}
          {result.excluded.length > 0 &&
            (chinese
              ? ` · 排除 ${result.excluded.length} 项`
              : ` · ${result.excluded.length} excluded`)}
        </span>
        {measured ? (
          <RunDetails result={result} workflow={workflow} platform={platform} chinese={chinese} />
        ) : (
          <a href={methodology} className={buttonVariants({ variant: "link", size: "sm" })}>
            {chinese ? "查看方案" : "View protocol"}
            <ArrowUpRight data-icon="inline-end" />
          </a>
        )}
      </CardFooter>
    </>
  );
}

export function HeroBenchmarkCard({ chinese = false }: { chinese?: boolean }) {
  const [platform, setPlatform] = useState<BenchmarkPlatform>("linux-x64");
  const [workflow, setWorkflow] = useState<CardTab>("parallel");
  return (
    <Card
      id="hero-benchmarks"
      className="bench-card"
      onKeyDownCapture={(event) => {
        event.currentTarget.dataset.input = "keyboard";
      }}
      onPointerDownCapture={(event) => {
        event.currentTarget.dataset.input = "pointer";
      }}
    >
      <CardHeader className="bench-header">
        <CardTitle>
          <h2>
            <span className="bench-icon">
              <ChartNoAxesColumnIncreasing aria-hidden />
            </span>
            {chinese ? "基准测试" : "Benchmarks"}
          </h2>
        </CardTitle>
        <CardAction className="bench-host">
          <Cpu className="bench-host-icon" aria-hidden />
          {workflow === "cargo-fit" ? (
            <span className="bench-fixed-host">{platformNames["macos-arm64"]}</span>
          ) : (
            <NativeSelect
              value={platform}
              aria-label={chinese ? "主机平台" : "Host platform"}
              onChange={(event) => {
                const selected = benchmarkPlatforms.find(
                  (host) => host === event.currentTarget.value,
                );
                if (selected) setPlatform(selected);
              }}
            >
              {benchmarkPlatforms.map((host) => (
                <NativeSelectOption key={host} value={host}>
                  {platformNames[host]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </CardAction>
      </CardHeader>
      <Tabs
        value={workflow}
        className="bench-tabs"
        onValueChange={(value) => {
          if (workflowKeys.includes(value as CardTab)) setWorkflow(value as CardTab);
        }}
      >
        <TabsList
          variant="line"
          className="bench-tab-list"
          aria-label={chinese ? "基准测试项目" : "Benchmark workload"}
        >
          <span
            aria-hidden
            className="bench-tab-ink"
            style={{ transform: `translateX(${100 * workflowKeys.indexOf(workflow)}%)` }}
          />
          {workflowKeys.map((key) => {
            const { icon: Icon, label } = workflows[key];
            return (
              <TabsTrigger value={key} key={key} aria-label={label[chinese ? 1 : 0]}>
                <Icon aria-hidden />
                {key === "tests" || (key === "cargo-fit" && chinese) ? (
                  <>
                    <span className="bench-full-label">{label[chinese ? 1 : 0]}</span>
                    <span className="bench-short-label">
                      {key === "cargo-fit" ? "兼容" : chinese ? "测试" : "Tests"}
                    </span>
                  </>
                ) : (
                  label[chinese ? 1 : 0]
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {workflowKeys.map((key) => (
          <TabsContent key={key} value={key} className="bench-panel">
            {key === "cargo-fit" ? (
              <BunBenchmarkPanel chinese={chinese} />
            ) : (
              <BenchmarkPanel key={platform} workflow={key} platform={platform} chinese={chinese} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  );
}
