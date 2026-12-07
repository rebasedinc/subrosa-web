import { useI18n } from "fumadocs-ui/contexts/i18n";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BenchmarkRun, WorkflowComparison } from "@/lib/benchmark-runs/types";

const sourceLink =
  "rounded-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current";
function useChinese() {
  return useI18n().locale === "zh";
}

const workflowLabels = {
  en: {
    concurrent: "Five concurrent builds",
    secondWorktree: "Build in a second worktree",
    firstEdit: "First edit in a new worktree",
    docs: "Documentation rebuild",
  },
  zh: {
    concurrent: "五个并发冷构建",
    secondWorktree: "在第二个工作树中构建",
    firstEdit: "在新工作树中首次修改",
    docs: "文档重建",
  },
};
const seconds = (ms: number) => (ms / 1000).toFixed(3);
const mib = (bytes: number) => (bytes / 1024 ** 2).toFixed(2);
const numeric = "text-right font-mono tabular-nums";
const tableClass =
  "text-xs sm:text-[0.8125rem] [&_td]:px-1.5 [&_th]:px-1.5 sm:[&_td]:px-3 sm:[&_th]:px-3";

function ComparisonTable({
  label,
  rows,
}: {
  label: string;
  rows: readonly {
    name: string;
    href?: string;
    cargoMs: number;
    subrosaMs: number;
    pairs: number;
    evidence: string;
  }[];
}) {
  const chinese = useChinese();
  return (
    <div className="not-prose my-5 min-w-0 rounded-xl border border-border">
      <Table aria-label={label} className={tableClass}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{chinese ? "场景" : "Case"}</TableHead>
            <TableHead scope="col" className="text-right">
              Cargo
            </TableHead>
            <TableHead scope="col" className="text-right">
              Subrosa
            </TableHead>
            <TableHead scope="col" className="text-right">
              {chinese ? "组数" : "Pairs"}
            </TableHead>
            <TableHead scope="col">
              <span className="sr-only">{chinese ? "数据依据" : "Evidence"}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <th scope="row" className="py-2.5 text-left leading-snug font-medium">
                {row.href ? (
                  <a
                    href={row.href}
                    className="rounded-sm underline decoration-border underline-offset-4 hover:decoration-current"
                  >
                    {row.name}
                  </a>
                ) : (
                  row.name
                )}
              </th>
              <TableCell className={numeric}>{seconds(row.cargoMs)} s</TableCell>
              <TableCell className={numeric}>{seconds(row.subrosaMs)} s</TableCell>
              <TableCell className={numeric}>{row.pairs}</TableCell>
              <TableCell className="text-right">
                <a
                  href={row.evidence}
                  className={sourceLink}
                  aria-label={chinese ? `${row.name} 的原始数据` : `Raw data for ${row.name}`}
                >
                  {chinese ? "原始数据" : "Raw"}
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function WorkflowTable({
  run,
  workflow,
}: {
  run: BenchmarkRun;
  workflow: "concurrent" | "secondWorktree" | "firstEdit";
}) {
  const chinese = useChinese();
  const labels = workflowLabels[chinese ? "zh" : "en"];
  return (
    <ComparisonTable
      label={labels[workflow]}
      rows={run.workflowHosts.map(({ host, slug, ...results }) => ({
        name: host,
        href: `${chinese ? "/zh" : ""}/docs/benchmarks/${slug}`,
        ...results[workflow],
      }))}
    />
  );
}

export function DocsRebuildTable({ run }: { run: BenchmarkRun }) {
  const labels = workflowLabels[useChinese() ? "zh" : "en"];
  return (
    <ComparisonTable
      label={labels.docs}
      rows={run.docsRebuildRuns.map((row) => ({ ...row, name: row.host }))}
    />
  );
}

export function BinaryFootprint({ run }: { run: BenchmarkRun }) {
  const chinese = useChinese();
  return (
    <div className="not-prose my-5 min-w-0 rounded-xl border border-border">
      <Table
        aria-label={
          chinese
            ? `${run.subrosaSizeBuild.host} 上的可执行文件大小`
            : `Executable footprint on ${run.subrosaSizeBuild.host}`
        }
        className={tableClass}
      >
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{chinese ? "可执行文件" : "Executable"}</TableHead>
            <TableHead scope="col" className="text-right">
              MiB
            </TableHead>
            <TableHead scope="col" className="text-right">
              {chinese ? "字节" : "Bytes"}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {run.binaryFootprint.map(({ tool, version, bytes }) => (
            <TableRow key={tool}>
              <th scope="row" className="py-2.5 text-left font-medium">
                <div>{tool}</div>
                <div className="mt-0.5 text-xs font-normal text-muted-foreground">
                  {chinese
                    ? version.replace(" candidate", " 候选版").replace("Combined", "合计")
                    : version}
                </div>
              </th>
              <TableCell className={numeric}>{mib(bytes)}</TableCell>
              <TableCell className={numeric}>{bytes.toLocaleString("en-US")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReportSource({ run }: { run: BenchmarkRun }) {
  const chinese = useChinese();
  return (
    <p className="text-sm text-muted-foreground">
      {chinese ? run.labelZh : run.label} · {chinese ? "数据版本" : "Evidence revision"}{" "}
      <code>{run.revision.slice(0, 12)}</code> ·{" "}
      <a href={run.workflowResults}>
        {chinese ? "上游基准套件（英文）" : "Upstream benchmark suite"}
      </a>
    </p>
  );
}

function WorkflowDetail({ name, result }: { name: string; result: WorkflowComparison }) {
  const chinese = useChinese();
  return (
    <div className="min-w-0 py-3">
      <dt className="font-medium">{name}</dt>
      <dd className="mt-1 space-y-1.5 text-sm text-muted-foreground">
        <div>
          <code>{result.command}</code>
        </div>
        <div>
          {chinese ? "版本" : "Revision"} <code>{result.revision.slice(0, 12)}</code> ·{" "}
          <a href={result.evidence} className={sourceLink}>
            {chinese ? "原始样本" : "Raw samples"}
          </a>
          {result.ratioRange && (
            <>
              {" "}
              · {chinese ? "配对试验耗时比" : "Paired wall-time ratios"}{" "}
              {result.ratioRange[0].toFixed(2)}–{result.ratioRange[1].toFixed(2)}×
            </>
          )}
        </div>
      </dd>
    </div>
  );
}

export function HostResults({ run, slug }: { run: BenchmarkRun; slug: string }) {
  const chinese = useChinese();
  const labels = workflowLabels[chinese ? "zh" : "en"];
  const host = run.workflowHosts.find((row) => row.slug === slug);
  if (!host) throw new Error(`Missing benchmark host ${slug}`);

  const workflows = [
    { name: labels.concurrent, ...host.concurrent },
    { name: labels.secondWorktree, ...host.secondWorktree },
    { name: labels.firstEdit, ...host.firstEdit },
  ];
  const docs = run.docsRebuildRuns.find((row) => row.host === host.host);

  return (
    <>
      <ReportSource run={run} />
      <ComparisonTable
        label={
          chinese ? `${host.host} 的构建和文档耗时` : `${host.host} build and documentation timings`
        }
        rows={docs ? [...workflows, { name: labels.docs, ...docs }] : workflows}
      />
      <dl className="not-prose divide-y divide-border text-sm">
        {workflows.map((result) => (
          <WorkflowDetail key={result.name} name={result.name} result={result} />
        ))}
        {docs && (
          <div className="py-3">
            <dt className="font-medium">{labels.docs}</dt>
            <dd className="mt-1 text-sm text-muted-foreground">
              {chinese ? "版本" : "Revision"}{" "}
              <code>
                {docs.revision.slice(0, 12)}
                {docs.revision.endsWith("-dirty") ? "-dirty" : ""}
              </code>{" "}
              ·{" "}
              <a href={run.docsRebuildMethod} className={sourceLink}>
                {chinese ? "文档测试设置与工具链" : "Docs workload and toolchain"}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </>
  );
}
