import { useI18n } from "fumadocs-ui/contexts/i18n";
import { ComparisonChart, ExactResults } from "@/components/benchmarks/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import report from "../../../content/benchmark-report.json";
import release from "../../../content/release.json";
import { platformLabel, platformNames } from "@/lib/platforms";
import { site } from "@/lib/site";

type Host = (typeof report.platforms)[number];
type Pair = { cargo: number; subrosa: number; pairs: number };

const worktree = "ripgrep worktree 2 build";
const concurrent = "ripgrep cold, 5 clients of each";
const mac = report.platforms.find(
  ({ name }) => platformLabel(name) === platformNames["macos-arm64"],
);
const linux = report.platforms.find(({ name }) => name === "Linux x64");

function measurement(host: Host | undefined, name: string, metric: number): Pair | undefined {
  const row = host?.samples.find(
    (sample) => sample[1] === name && /^cargo(?:$| \(separate targets\)$)/.test(sample[2]),
  );
  if (!row) return;
  const [cargo, subrosa] = row[metric].split(" / ").map(Number);
  if (!Number.isFinite(cargo) || !Number.isFinite(subrosa)) return;
  return { cargo, subrosa, pairs: Number(row[3]) };
}

function useChinese() {
  return useI18n().locale === "zh";
}

export function BenchmarkOverview() {
  const zh = useChinese();
  const reuse = measurement(linux, worktree, 4);
  const cpu = measurement(mac, concurrent, 5);
  const stats = [
    ...(reuse && reuse.subrosa > 0
      ? [
          {
            value: `${(reuse.cargo / reuse.subrosa).toFixed(1)}×`,
            title: zh ? "第二个工作树的加速倍数" : "Second-worktree speedup",
            detail: zh
              ? `Linux x64 · ${reuse.pairs} 组配对试验`
              : `Linux x64 · ${reuse.pairs} paired ${reuse.pairs === 1 ? "trial" : "trials"}`,
            href: "#worktree-performance",
          },
        ]
      : []),
    ...(cpu && cpu.cargo > 0 && cpu.subrosa < cpu.cargo
      ? [
          {
            value: `${Math.round((1 - cpu.subrosa / cpu.cargo) * 100)}%`,
            title: zh ? "五个并发构建节省的 CPU 时间" : "Less CPU time for five builds",
            detail: zh
              ? `${platformNames["macos-arm64"]} · ${cpu.pairs} 组配对试验`
              : `${platformNames["macos-arm64"]} · ${cpu.pairs} paired ${cpu.pairs === 1 ? "trial" : "trials"}`,
            href: "#concurrent-resources",
          },
        ]
      : []),
    {
      value: report.resolution.completed.count.toLocaleString(zh ? "zh-CN" : "en-US"),
      title: zh ? "已比较的 crate" : "Crates evaluated",
      detail: zh ? "crates.io 依赖解析" : "crates.io dependency resolution",
      href: "#dependency-resolution",
    },
    {
      value: String(report.platforms.length),
      title: zh ? "实测主机平台" : "Measured host platforms",
      detail: zh ? "macOS、Linux 和 Windows" : "macOS, Linux, and Windows",
      href: "#exact-measurements",
    },
  ];
  return (
    <div className="not-prose">
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        {stats.map(({ value, title, detail, href }) => (
          <a key={href} href={href} className="group rounded-lg">
            <Card className="h-full gap-2 group-hover:border-brand-text">
              <CardHeader>
                <p className="text-2xl leading-none font-semibold text-brand-text tabular-nums sm:text-3xl">
                  {value}
                </p>
                <CardTitle className="mt-2 leading-snug">{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">{detail}</CardContent>
            </Card>
          </a>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {zh ? "保留的工作流数据" : "Retained workflow measurements"} · {report.date} UTC ·{" "}
        <code title={report.revision}>{report.revision.slice(0, 12)}</code>
      </p>
    </div>
  );
}

const workflows = {
  reuse: {
    hosts: report.platforms,
    rows: [[worktree, "", ""]],
    metric: 4,
    title: ["Unchanged ripgrep build in a second worktree", "在第二个工作树构建未改动的 ripgrep"],
    caption: [
      "Elapsed time. Same revision on both worktrees. Shorter is better.",
      "构建耗时。两个工作树使用相同版本，越短越好。",
    ],
  },
  firstEdit: {
    hosts: report.platforms,
    rows: [["ripgrep worktree 2, first edit in a new worktree", "", ""]],
    metric: 4,
    title: ["First source edit in a new ripgrep worktree", "在新工作树中首次修改 ripgrep 源码"],
    caption: [
      "Elapsed time after a source edit. Shorter is better.",
      "修改源码后的构建耗时，越短越好。",
    ],
  },
  docs: {
    hosts: report.platforms,
    rows: [["ripgrep edit, doc, defaults", "", ""]],
    metric: 4,
    title: ["Rebuild ripgrep documentation after an edit", "修改后重新构建 ripgrep 文档"],
    caption: [
      "Elapsed time with default settings. Shorter is better.",
      "默认设置下的耗时，越短越好。",
    ],
  },
  development: {
    hosts: linux ? [linux] : [],
    rows: [
      ["ripgrep cold build, defaults", "Cold build", "冷构建"],
      ["ripgrep edit, build, defaults", "Edit + build", "修改后构建"],
      ["ripgrep warm no-op check, defaults", "Warm check", "热检查"],
      ["ripgrep edit, doc, defaults", "Docs rebuild", "文档重建"],
    ],
    metric: 4,
    title: ["The ripgrep development loop on Linux x64", "Linux x64 上的 ripgrep 开发流程"],
    caption: [
      "Elapsed time on Linux x64. See all platforms below, including cases where Cargo led.",
      "Linux x64 上的耗时。下方提供全部平台的数据，也包括 Cargo 用时较短的情况。",
    ],
  },
  concurrent: {
    hosts: report.platforms,
    rows: [[concurrent, "", ""]],
    metric: 5,
    title: ["CPU time for five concurrent cold builds", "五个并发冷构建的 CPU 时间"],
    caption: [
      "Total CPU time. Five separate Cargo targets and one shared Subrosa store. Shorter is better.",
      "CPU 总时间。Cargo 使用五个独立的目标目录，Subrosa 共用一个存储。越短越好。",
    ],
  },
  testing: {
    hosts: linux ? [linux] : [],
    rows: [
      ["semver cold test, defaults", "Cold test", "冷启动测试"],
      ["semver warm test, defaults", "Warm test", "热测试"],
      ["semver warm test with no reuse, defaults", "Fresh tests", "重新运行测试"],
      ["semver warm coverage, defaults", "Coverage", "覆盖率"],
    ],
    metric: 4,
    title: ["semver tests and coverage on Linux x64", "Linux x64 上的 semver 测试与覆盖率"],
    caption: [
      "Elapsed time. The fresh-tests row disables Subrosa test result reuse.",
      "运行耗时。「重新运行测试」一行关闭了 Subrosa 的测试结果复用。",
    ],
  },
} as const;

export function WorkflowComparison({ workflow }: { workflow: keyof typeof workflows }) {
  const zh = useChinese();
  const language = zh ? 1 : 0;
  const { hosts, rows, metric, title, caption } = workflows[workflow];
  const data = hosts.flatMap((host) =>
    rows.flatMap(([name, en, chinese]) => {
      const pair = measurement(host, name, metric);
      return pair ? [{ label: (zh ? chinese : en) || platformLabel(host.name), ...pair }] : [];
    }),
  );
  if (!data.length) return null;
  return (
    <>
      <ComparisonChart
        data={data}
        title={title[language]}
        caption={caption[language]}
        unit="s"
        labelWidth={95}
      />
      <ExactResults>
        <table className="my-3 w-full text-left text-sm tabular-nums">
          <thead>
            <tr>
              <th scope="col">{zh ? "场景" : "Scenario"}</th>
              <th scope="col">Subrosa</th>
              <th scope="col">Cargo</th>
              <th scope="col">{zh ? "配对数" : "Pairs"}</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ label, cargo, subrosa, pairs }) => (
              <tr key={label} className="border-t border-border">
                <th className="py-1 font-normal" scope="row">
                  {label}
                </th>
                <td>{subrosa} s</td>
                <td>{cargo} s</td>
                <td>{pairs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExactResults>
    </>
  );
}

export function ResolutionComparison() {
  const zh = useChinese();
  const { completed, cargo, subrosa, joint, exact, revision, index } = report.resolution;
  const fmt = (n: number) => n.toLocaleString(zh ? "zh-CN" : "en-US");
  const rows = [
    [zh ? "Subrosa 解析成功" : "Subrosa resolved", subrosa, "bg-chart-1"],
    [zh ? "Cargo 解析成功" : "Cargo resolved", cargo, "bg-[var(--chart-cargo)]"],
    [
      zh ? "双方都解析成功时，结果完全匹配" : "Exact matches when both resolved",
      exact,
      "bg-chart-1",
    ],
  ] as const;
  return (
    <figure className="not-prose my-4 min-w-0 rounded-xl border border-border bg-card p-3.5 sm:p-5">
      <div className="grid gap-4">
        {rows.map(([name, { count, total }, color]) => (
          <div key={name} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <span className="font-medium">{name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {fmt(count)} / {fmt(total)} · {((count / total) * 100).toFixed(2)}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-sm bg-muted" aria-hidden>
              <div className={`h-full ${color}`} style={{ width: `${(count / total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 text-xs leading-relaxed text-muted-foreground">
        {zh
          ? `共比较 ${fmt(completed.count)} 个 crate。其中 ${fmt(cargo.count - joint.count)} 个 crate 仅 Cargo 解析成功。“完全匹配”要求包版本、功能和绑定一致。`
          : `${fmt(completed.count)} crates compared. Cargo resolved ${fmt(cargo.count - joint.count)} that Subrosa did not resolve. Exact matches agree on package versions, features, and bindings.`}{" "}
        {zh ? "测量版本" : "Measured revision"}{" "}
        <code title={revision}>{revision.slice(0, 12)}</code> · crates.io{" "}
        <code title={index}>{index.slice(0, 12)}</code>
        {release.revision && (
          <>
            {" "}
            ·{" "}
            <a
              className="underline"
              href={`${site.repo}/blob/${release.revision}/benchmarks/resolution/README.md`}
            >
              {zh ? "解析报告" : "Resolver report"}
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}

export function BuildCompatibility() {
  const zh = useChinese();
  const { matched, judged, selected, revision } = report.compatibility;
  const number = new Intl.NumberFormat(zh ? "zh-CN" : "en-US");
  const percentage = `${((matched / judged) * 100).toFixed(2)}%`;
  return (
    <p>
      {zh
        ? `在 crates.io 热度排名前 ${number.format(selected)} 的 crate 中，Subrosa 在 Linux x64 上与 Cargo 的构建结果一致率为 ${percentage}（${number.format(matched)} / ${number.format(judged)} 个可判定的 crate）。分母不计入 Cargo 构建失败、缺少前置条件或没有结果的 crate。`
        : `On Linux x64, Subrosa agreed with Cargo on ${number.format(matched)} of ${number.format(judged)} judged crates (${percentage}) from the top ${number.format(selected)} on crates.io. The denominator excludes Cargo failures, missing prerequisites, and any crates without a result.`}{" "}
      {zh ? "测量版本" : "Measured revision"} <code title={revision}>{revision.slice(0, 12)}</code>.
      {release.revision && (
        <>
          {" "}
          <a href={`${site.repo}/blob/${release.revision}/benchmarks/compatibility/README.md`}>
            {zh ? "查看完整构建报告" : "Read the full build report"}
          </a>
        </>
      )}
    </p>
  );
}

export function DistributionComparison() {
  const zh = useChinese();
  const { sizes, revision } = report.distribution;
  const data = sizes.map(({ name, cargo, subrosa }) => ({
    label: platformLabel(name),
    cargo,
    subrosa,
  }));
  return (
    <>
      <ComparisonChart
        data={data}
        title={zh ? "各平台的独立可执行文件" : "Standalone executables by platform"}
        caption={
          zh
            ? "未压缩大小（MiB）。Rust 工具链和构建缓存另计。"
            : "Uncompressed size in MiB. Toolchains and build caches are measured separately."
        }
        unit="MiB"
      />
      <p>
        {zh ? "测量版本" : "Measured revision"}{" "}
        <code title={revision}>{revision.slice(0, 12)}</code>.
      </p>
      <ExactResults>
        <table className="my-3 w-full text-left text-sm tabular-nums">
          <thead>
            <tr>
              <th scope="col">{zh ? "平台" : "Platform"}</th>
              <th scope="col">Subrosa</th>
              <th scope="col">Cargo</th>
              <th scope="col">{zh ? "Subrosa 下载" : "Subrosa download"}</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map(({ name, cargo, subrosa, download }) => (
              <tr key={name} className="border-t border-border">
                <th className="py-1 font-normal" scope="row">
                  {platformLabel(name)}
                </th>
                <td>{subrosa} MiB</td>
                <td>{cargo} MiB</td>
                <td>{download} MiB</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExactResults>
    </>
  );
}
