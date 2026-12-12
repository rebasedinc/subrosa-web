import { useI18n } from "fumadocs-ui/contexts/i18n";
import {
  concurrent,
  coverage as nativeCoverage,
  coverageHeaders,
  evidenceUrl,
  nativeSummary,
} from "@/lib/benchmark-report";
import type { ReactNode } from "react";
import report from "../../../content/benchmark-report.json";

// The sentences of the benchmark overview, written from the published report in English or Chinese.
// A new release changes the report and its evidence, so this page needs no hand edit of its numbers.

type Host = (typeof report.platforms)[number];
type Coverage = {
  coverage: Record<string, { completed: string[] }>;
  limits?: { daily_workflows_per_platform?: number; cold_projects_per_platform?: number };
};

// Each release keeps its evidence in public/benchmark-evidence/<version>/. Use the one that the report names.
const evidence = import.meta.glob<Coverage>("../../../public/benchmark-evidence/*/coverage.json", {
  eager: true,
  import: "default",
});
const coverage = Object.entries(evidence).find(([path]) =>
  path.endsWith(`/${report.version}/coverage.json`),
)?.[1];

const hostKeys: Record<string, string> = {
  "macOS Arm64": "macos-arm64",
  "Linux x64": "linux-x64",
  "Linux Arm64": "linux-arm64",
  "Windows x64": "windows-x64",
};

// The host with the most timing pairs gives the examples.
const lead = [...report.platforms].sort((a, b) => b.samples.length - a.samples.length)[0] as
  | Host
  | undefined;
const machineOf = (name: string) => {
  const hardware = report.machines.find(([host]) => host === name)?.[1];
  return hardware ? `${name} (${hardware})` : name;
};

type Pair = { cargo: number; subrosa: number };

/** A Cargo-versus-Subrosa pair of one workload: `metric` 4 is wall time, 5 is CPU time. */
function pair(host: Host | undefined, workload: string, metric = 4): Pair | undefined {
  const row = host?.samples.find(
    (sample) => sample[1] === workload && /^cargo(?:$| \(separate targets\)$)/.test(sample[2]),
  );
  const [cargo, subrosa] = row?.[metric].split(" / ").map(Number) ?? [];
  if (!Number.isFinite(cargo) || !Number.isFinite(subrosa)) return;
  return { cargo, subrosa };
}

const seconds = (value: number) =>
  value < 1 ? `${Math.round(value * 1000)} ms` : `${value.toFixed(3)} s`;
const count = (value: number) => value.toLocaleString("en-US");
const words = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
/** A count of ten or less as a word, a larger one as digits. */
const word = (value: number) => words[value] ?? count(value);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const list = (items: string[], zh: boolean) =>
  new Intl.ListFormat(zh ? "zh" : "en", { type: "conjunction" })
    .formatToParts(items)
    .map(({ type, value }) => (zh && type === "literal" && value === "和" ? " 和 " : value))
    .join("");

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
function localDate(date: string, zh: boolean) {
  const match = /^(\w+) (\d+), (\d+)$/.exec(date);
  const month = match ? months.indexOf(match[1]) + 1 : 0;
  return zh && match && month ? `${match[3]} 年 ${month} 月 ${match[2]} 日` : date;
}

function useChinese() {
  return useI18n().locale === "zh";
}

function Revision({ value }: { value: string }) {
  return <code>{value.slice(0, 8)}</code>;
}

/** The run that the report describes, and how much of the plan each host completed. */
export function RunSummary() {
  const zh = useChinese();
  if (nativeCoverage) {
    const labels = zh ? ["主机", "命令", "比 Cargo 快", "持平", "较慢"] : coverageHeaders;
    return (
      <>
        <p>
          {report.version} · {zh ? "测量提交" : "Measured commit"}{" "}
          <a href={`https://github.com/rebasedinc/subrosa/commit/${report.revision}`}>
            <Revision value={report.revision} />
          </a>{" "}
          · {localDate(report.date, zh)}
        </p>
        {nativeSummary(zh).map((line) => (
          <p key={line}>{line}</p>
        ))}
        <div className="relative overflow-auto prose-no-margin my-6">
          <table>
            <thead>
              <tr>
                {labels.map((label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {nativeCoverage.map(([name, ...counts]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {counts.map((value, i) => (
                    <td key={labels[i + 1]}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }
  const daily = coverage?.limits?.daily_workflows_per_platform;
  const cold = coverage?.limits?.cold_projects_per_platform;
  const hosts = report.platforms.map((host) => {
    const completed = coverage?.coverage[hostKeys[host.name]]?.completed ?? [];
    return {
      name: host.name,
      daily: completed.filter((workflow) => workflow.startsWith("daily-")).length,
      cold: completed.filter((workflow) => workflow.startsWith("cold-")).length,
      pairs: host.samples.length,
    };
  });
  const complete = daily ? hosts.filter((host) => host.daily === daily).map((h) => h.name) : [];
  const empty = hosts.filter((host) => host.pairs === 0).map((host) => host.name);
  const headers = zh
    ? [report.version, "日常工作流", "冷构建项目", "配对测量"]
    : [report.version, "Daily workflows", "Cold projects", "Timing pairs"];
  return (
    <>
      <p>
        {zh
          ? `${localDate(report.date, true)}的测量使用 ${report.version} 冻结提交 `
          : `The ${report.date} run measured the frozen ${report.version} executable at `}
        <Revision value={report.revision} />
        {zh
          ? " 对应的可执行文件。每组数据包含两种工具各一次运行。"
          : ". Each pair contains one run per tool."}
        {complete.length > 0 &&
          (zh
            ? `${list(complete.map(machineOf), true)} 完成了全部 ${daily} 项日常工作流。`
            : ` ${list(complete.map(machineOf), false)} completed all ${daily} daily workflows.`)}
        {empty.length > 0 &&
          (zh
            ? `${list(empty, true)} 没有产生配对测量。`
            : ` ${list(empty, false)} produced no timing pair.`)}
      </p>
      {coverage && (
        <div className="relative overflow-auto prose-no-margin my-6">
          <table>
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hosts.map((host) => (
                <tr key={host.name}>
                  <td>{host.name}</td>
                  <td>{daily ? `${host.daily}/${daily}` : host.daily}</td>
                  <td>{cold ? `${host.cold}/${cold}` : host.cold}</td>
                  <td>{host.pairs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Cold builds of the lead host against Cargo, in the 10% band of each project's Cargo time. */
export function ColdBuildSummary() {
  return coldBuildSummary(useChinese());
}

export function coldBuildSummary(zh: boolean) {
  if (!lead) return null;
  const cold = (row: string[]) =>
    row[0].startsWith("cold-") || (nativeCoverage && row[1] === "ripgrep worktree 1 build");
  const projects = lead.samples.filter(cold).flatMap((row) => {
    const result = pair(lead, row[1]);
    return result ? [{ name: row[1].split(" ")[0], ...result }] : [];
  });
  if (projects.length === 0) return null;
  const faster = projects.filter((p) => p.subrosa < p.cargo * 0.9).map((p) => p.name);
  const slower = projects.filter((p) => p.subrosa > p.cargo * 1.1).map((p) => p.name);
  const within = projects
    .filter((p) => !faster.includes(p.name) && !slower.includes(p.name))
    .map((p) => p.name);
  const machine = machineOf(lead.name);
  const per = coverage?.limits?.cold_projects_per_platform;
  const others = report.platforms.filter((host) => host !== lead);
  const otherPairs = others.reduce((total, host) => total + host.samples.filter(cold).length, 0);
  const sentences = zh
    ? [
        `${machine} 上有 ${projects.length} 个项目完成了冷构建测量。`,
        faster.length > 0 && `Subrosa 在 ${list(faster, true)} 上耗时减少超过 10%。`,
        within.length > 0 && `${list(within, true)} 与 Cargo 的差距在 10% 以内。`,
        slower.length > 0 && `Subrosa 在 ${list(slower, true)} 上耗时增加超过 10%。`,
        per && `其他主机完成了 ${otherPairs}/${per * others.length} 组冷构建配对。`,
      ]
    : [
        `${capital(word(projects.length))} ${projects.length === 1 ? "project" : "projects"} finished on ${machine}.`,
        faster.length > 0 && `Subrosa took over 10% less time for ${list(faster, false)}.`,
        within.length > 0 && `${list(within, false)} finished within 10% of Cargo.`,
        slower.length > 0 && `Subrosa took over 10% more time for ${list(slower, false)}.`,
        per && `The other hosts completed ${otherPairs} of ${per * others.length} cold pairs.`,
      ];
  return sentences.filter(Boolean).join(zh ? "" : " ");
}

const findings = {
  worktree: (zh: boolean, machine: string) => {
    const r = pair(lead, "ripgrep worktree 2 build");
    if (!r) return null;
    return zh
      ? `在 ${machine} 上，第二个 ripgrep 工作树的构建耗时为 Subrosa ${seconds(r.subrosa)}、Cargo ${seconds(r.cargo)}。`
      : `On ${machine}, the second ripgrep worktree took ${seconds(r.subrosa)} with Subrosa and ${seconds(r.cargo)} with Cargo.`;
  },
  firstEdit: (zh: boolean, machine: string) => {
    const r = pair(lead, "ripgrep worktree 2, first edit in a new worktree");
    if (!r) return null;
    return zh
      ? `在 ${machine} 上，新工作树中的首次编辑耗时为 Subrosa ${seconds(r.subrosa)}、Cargo ${seconds(r.cargo)}。`
      : `On ${machine}, the first edit in a new worktree took ${seconds(r.subrosa)} with Subrosa and ${seconds(r.cargo)} with Cargo.`;
  },
  check: (zh: boolean, machine: string) => {
    const cold = pair(lead, "ripgrep cold check, defaults");
    const warm = pair(lead, "ripgrep warm no-op check, defaults");
    if (!cold || !warm) return null;
    return zh
      ? `在 ${machine} 上，Cargo 和 Subrosa 冷检查 ripgrep 分别耗时 ${seconds(cold.cargo)} 和 ${seconds(cold.subrosa)}。源码不变时重查分别耗时 ${seconds(warm.cargo)} 和 ${seconds(warm.subrosa)}。`
      : `On ${machine}, a cold ripgrep check took ${seconds(cold.cargo)} with Cargo and ${seconds(cold.subrosa)} with Subrosa. The unchanged check took ${seconds(warm.cargo)} and ${seconds(warm.subrosa)}, respectively.`;
  },
  concurrent: (zh: boolean, machine: string) => {
    const wall = pair(lead, concurrent);
    const cpu = pair(lead, concurrent, 5);
    if (!wall || !cpu) return null;
    return zh
      ? `在 ${machine} 上，Cargo 和 Subrosa 完成五个并发 ripgrep 构建分别需要 ${seconds(wall.cargo)} 和 ${seconds(wall.subrosa)}，分别消耗 ${cpu.cargo.toFixed(1)} 和 ${cpu.subrosa.toFixed(1)} CPU 秒。`
      : `On ${machine}, five ripgrep requests took ${seconds(wall.cargo)} with Cargo and ${seconds(wall.subrosa)} with Subrosa. The jobs used ${cpu.cargo.toFixed(1)} and ${cpu.subrosa.toFixed(1)} CPU-seconds, respectively.`;
  },
};

/** One measured finding of the lead host, as a sentence. */
export function Finding({ kind }: { kind: keyof typeof findings }) {
  return finding(kind, useChinese());
}

export function finding(kind: unknown, zh: boolean) {
  if (typeof kind !== "string" || !Object.hasOwn(findings, kind))
    throw new Error("Invalid benchmark finding");
  return lead ? findings[kind as keyof typeof findings](zh, machineOf(lead.name)) : null;
}

/** The size range of the release executables and their downloads. */
export function ArchiveSizes() {
  const zh = useChinese();
  const sizes = report.distribution?.sizes ?? [];
  if (sizes.length === 0) return null;
  const range = (values: number[]) =>
    `${Math.min(...values).toFixed(2)}–${Math.max(...values).toFixed(2)} MiB`;
  const executables = range(sizes.map((size) => size.subrosa));
  const downloads = range(sizes.map((size) => size.download));
  return zh
    ? `${sizes.length} 个原生可执行文件压缩前为 ${executables}，下载大小为 ${downloads}。`
    : `The ${word(sizes.length)} native executables span ${executables} before compression. Downloads span ${downloads}.`;
}

/** The earlier dependency resolution study. */
export function ResolutionSummary() {
  const zh = useChinese();
  const { revision, joint, exact } = report.resolution;
  return zh ? (
    <>
      在 <Revision value={revision} />
      {`，两种工具都成功解析的相同 crate 有 ${count(joint.count)} 个，其中 ${count(exact.count)} 个的依赖图完全一致。`}
    </>
  ) : (
    <>
      At <Revision value={revision} />
      {`, both tools resolved ${count(joint.count)} of the same crates. Their graphs matched exactly for ${count(exact.count)} of those crates.`}
    </>
  );
}

/** The earlier build compatibility study on Linux x64. */
export function CompatibilitySummary() {
  const zh = useChinese();
  const { revision, judged, selected, matched } = report.compatibility;
  return zh ? (
    <>
      在 <Revision value={revision} />
      {`，Linux x64 上排名前 ${count(selected)} 的 crate 中有 ${count(judged)} 个得出判定结果。Subrosa 在其中 ${count(matched)} 个上与 Cargo 一致。`}
    </>
  ) : (
    <>
      At <Revision value={revision} />
      {`, ${count(judged)} of the top ${count(selected)} crates had a judged result on Linux x64. Subrosa matched Cargo on ${count(matched)}.`}
    </>
  );
}

/** A link to a file of the evidence of the release that the report describes. */
export function EvidenceLink({ file, children }: { file: string; children: ReactNode }) {
  return <a href={evidenceUrl(file)}>{children}</a>;
}
